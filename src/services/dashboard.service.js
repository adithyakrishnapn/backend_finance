const Transaction = require('../models/Transaction');

function buildMatch(query) {
  const match = { isDeleted: false };

  if (query.type) match.type = query.type;
  if (query.category) match.category = query.category;

  if (query.startDate || query.endDate) {
    match.date = {};
  }

  if (query.startDate) {
    match.date.$gte = new Date(query.startDate);
  }

  if (query.endDate) {
    const endDate = new Date(query.endDate);
    endDate.setHours(23, 59, 59, 999);
    match.date.$lte = endDate;
  }

  return match;
}

async function getSummary(query) {
  const match = buildMatch(query);
  const summary = await Transaction.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalIncome: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
                },
              },
              totalExpenses: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
                },
              },
              totalRecords: { $sum: 1 },
            },
          },
        ],
        categoryTotals: [
          {
            $group: {
              _id: '$category',
              income: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
                },
              },
              expense: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
                },
              },
            },
          },
          { $sort: { _id: 1 } },
        ],
        monthlyTrends: [
          {
            $group: {
              _id: {
                year: { $year: '$date' },
                month: { $month: '$date' },
              },
              income: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
                },
              },
              expense: {
                $sum: {
                  $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
                },
              },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ],
        recentActivity: [
          { $sort: { date: -1, createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              amount: 1,
              type: 1,
              category: 1,
              date: 1,
              notes: 1,
            },
          },
        ],
      },
    },
  ]);

  const totals = summary[0]?.totals?.[0] || {
    totalIncome: 0,
    totalExpenses: 0,
    totalRecords: 0,
  };

  return {
    totalIncome: totals.totalIncome,
    totalExpenses: totals.totalExpenses,
    netBalance: totals.totalIncome - totals.totalExpenses,
    totalRecords: totals.totalRecords,
    categoryTotals: summary[0]?.categoryTotals || [],
    monthlyTrends: summary[0]?.monthlyTrends || [],
    recentActivity: summary[0]?.recentActivity || [],
  };
}

module.exports = {
  getSummary,
};
