CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

CREATE TABLE participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  CONSTRAINT participant_identity CHECK (
    user_id IS NOT NULL OR email IS NOT NULL
  )
);

CREATE UNIQUE INDEX unique_user_per_group
ON participants (group_id, user_id)
WHERE user_id IS NOT NULL;

CREATE INDEX idx_participants_group ON participants(group_id);
CREATE INDEX idx_participants_user ON participants(user_id);

ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

CREATE TABLE expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  payer_participant_id UUID NOT NULL REFERENCES participants(id),
  payer_user_id UUID REFERENCES auth.users(id),
  expense_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX idx_expenses_group ON expenses(group_id);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE TABLE expense_splits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES participants(id),
  share_amount INTEGER NOT NULL CHECK (share_amount >= 0),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX idx_splits_expense ON expense_splits(expense_id);
CREATE INDEX idx_splits_participant ON expense_splits(participant_id);

ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "groups_select"
ON groups FOR SELECT
USING (
  owner_id = auth.uid()
  OR id IN (
    SELECT group_id FROM participants WHERE user_id = auth.uid()
  )
);

CREATE POLICY "groups_insert"
ON groups FOR INSERT
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "groups_update"
ON groups FOR UPDATE
USING (auth.uid() = owner_id);

CREATE POLICY "groups_delete"
ON groups FOR DELETE
USING (auth.uid() = owner_id);

CREATE POLICY "participants_select"
ON participants FOR SELECT
USING (
  group_id IN (
    SELECT id FROM groups WHERE owner_id = auth.uid()
  )
  OR user_id = auth.uid()
);

CREATE POLICY "participants_manage_owner"
ON participants FOR ALL
USING (
  group_id IN (
    SELECT id FROM groups WHERE owner_id = auth.uid()
  )
);

CREATE POLICY "expenses_select"
ON expenses FOR SELECT
USING (
  group_id IN (
    SELECT group_id FROM participants WHERE user_id = auth.uid()
  )
);

CREATE POLICY "expenses_insert"
ON expenses FOR INSERT
WITH CHECK (
  group_id IN (
    SELECT group_id FROM participants WHERE user_id = auth.uid()
  )
);

CREATE POLICY "splits_select"
ON expense_splits FOR SELECT
USING (
  expense_id IN (
    SELECT id FROM expenses WHERE group_id IN (
      SELECT group_id FROM participants WHERE user_id = auth.uid()
    )
  )
);

CREATE POLICY "splits_insert"
ON expense_splits FOR INSERT
WITH CHECK (
  expense_id IN (
    SELECT id FROM expenses WHERE group_id IN (
      SELECT group_id FROM participants WHERE user_id = auth.uid()
    )
  )
);

CREATE OR REPLACE FUNCTION validate_split_total()
RETURNS TRIGGER AS $$
DECLARE
  total INTEGER;
  expense_amt INTEGER;
BEGIN
  SELECT COALESCE(SUM(share_amount), 0)
  INTO total
  FROM expense_splits
  WHERE expense_id = NEW.expense_id;

  SELECT amount INTO expense_amt
  FROM expenses WHERE id = NEW.expense_id;

  IF total + NEW.share_amount > expense_amt THEN
    RAISE EXCEPTION 'Split exceeds expense amount';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_split_total
BEFORE INSERT OR UPDATE ON expense_splits
FOR EACH ROW EXECUTE FUNCTION validate_split_total();

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_groups_updated
BEFORE UPDATE ON groups
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_expenses_updated
BEFORE UPDATE ON expenses
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
