-- SplitMint Database Schema for Supabase
-- Run these SQL commands in your Supabase SQL Editor

-- 1. Create groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 2. Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 3. Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  paid_by UUID NOT NULL REFERENCES participants(id) ON DELETE RESTRICT,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 4. Create expense_splits table (to track who owes what)
CREATE TABLE IF NOT EXISTS expense_splits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE RESTRICT,
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 5. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_groups_owner ON groups(owner_id);
CREATE INDEX IF NOT EXISTS idx_participants_group ON participants(group_id);
CREATE INDEX IF NOT EXISTS idx_expenses_group ON expenses(group_id);
CREATE INDEX IF NOT EXISTS idx_expenses_paid_by ON expenses(paid_by);
CREATE INDEX IF NOT EXISTS idx_expense_splits_expense ON expense_splits(expense_id);
CREATE INDEX IF NOT EXISTS idx_expense_splits_participant ON expense_splits(participant_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

-- 7. Create RLS Policies for groups
-- Users can view groups they own
CREATE POLICY "Users can view their own groups"
  ON groups FOR SELECT
  USING (auth.uid() = owner_id);

-- Users can insert their own groups
CREATE POLICY "Users can insert their own groups"
  ON groups FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- Users can update their own groups
CREATE POLICY "Users can update their own groups"
  ON groups FOR UPDATE
  USING (auth.uid() = owner_id);

-- Users can delete their own groups
CREATE POLICY "Users can delete their own groups"
  ON groups FOR DELETE
  USING (auth.uid() = owner_id);

-- 8. Create RLS Policies for participants
-- Users can view participants in their groups
CREATE POLICY "Users can view participants in their groups"
  ON participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = participants.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can insert participants in their groups
CREATE POLICY "Users can insert participants in their groups"
  ON participants FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can update participants in their groups
CREATE POLICY "Users can update participants in their groups"
  ON participants FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = participants.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can delete participants in their groups
CREATE POLICY "Users can delete participants in their groups"
  ON participants FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = participants.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- 9. Create RLS Policies for expenses
-- Users can view expenses in their groups
CREATE POLICY "Users can view expenses in their groups"
  ON expenses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = expenses.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can insert expenses in their groups
CREATE POLICY "Users can insert expenses in their groups"
  ON expenses FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can update expenses in their groups
CREATE POLICY "Users can update expenses in their groups"
  ON expenses FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = expenses.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can delete expenses in their groups
CREATE POLICY "Users can delete expenses in their groups"
  ON expenses FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = expenses.group_id
      AND groups.owner_id = auth.uid()
    )
  );

-- 10. Create RLS Policies for expense_splits
-- Users can view expense splits in their groups
CREATE POLICY "Users can view expense splits in their groups"
  ON expense_splits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM expenses
      JOIN groups ON groups.id = expenses.group_id
      WHERE expenses.id = expense_splits.expense_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can insert expense splits in their groups
CREATE POLICY "Users can insert expense splits in their groups"
  ON expense_splits FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM expenses
      JOIN groups ON groups.id = expenses.group_id
      WHERE expenses.id = expense_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can update expense splits in their groups
CREATE POLICY "Users can update expense splits in their groups"
  ON expense_splits FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM expenses
      JOIN groups ON groups.id = expenses.group_id
      WHERE expenses.id = expense_splits.expense_id
      AND groups.owner_id = auth.uid()
    )
  );

-- Users can delete expense splits in their groups
CREATE POLICY "Users can delete expense splits in their groups"
  ON expense_splits FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM expenses
      JOIN groups ON groups.id = expenses.group_id
      WHERE expenses.id = expense_splits.expense_id
      AND groups.owner_id = auth.uid()
    )
  );

-- 11. Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = TIMEZONE('utc', NOW());
   RETURN NEW;
END;
$$ language 'plpgsql';

-- 12. Create triggers for auto-updating timestamps
CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Done! Your database is now ready for SplitMint
