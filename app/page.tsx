import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Split Expenses with Friends Effortlessly
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            SplitMint helps you manage group expenses, track who owes whom, and settle up with AI-powered insights.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/groups"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Get Started
            </Link>
            <Link
              href="/mintsense"
              className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Try MintSense AI
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-blue-600 text-3xl font-bold mb-2">📊</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Expenses</h3>
            <p className="text-gray-600">Easily log and categorize expenses for your groups</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-green-600 text-3xl font-bold mb-2">⚖️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Calculate Balances</h3>
            <p className="text-gray-600">Instantly see who owes whom and settle up quickly</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-purple-600 text-3xl font-bold mb-2">🤖</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Insights</h3>
            <p className="text-gray-600">Get smart suggestions for managing group finances</p>
          </div>
        </div>
      </div>
    </div>
  );
}
