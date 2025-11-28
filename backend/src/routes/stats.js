const express = require('express');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const router = express.Router();
const { mean } = require('../utils/stats');
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Cache for stats
let cachedStats = null;
let isCalculating = false;

async function calculateStats() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const items = JSON.parse(raw);

  return {
    total: items.length,
    averagePrice: mean(items.map((item) => item.price)),
  };
}

async function initializeCache() {
  try {
    cachedStats = await calculateStats();

    // Watch for file changes and invalidate cache
    fsSync.watchFile(DATA_PATH, async (curr, prev) => {
      if (curr.mtime !== prev.mtime) {
        if (!isCalculating) {
          isCalculating = true;
          try {
            cachedStats = await calculateStats();
          } catch (err) {
            console.error('Error recalculating stats:', err);
            // Invalidate cache on error
            cachedStats = null;
          } finally {
            isCalculating = false;
          }
        }
      }
    });
  } catch (err) {
    console.error('Error initializing stats cache:', err);
  }
}

initializeCache();

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    if (cachedStats) {
      return res.json(cachedStats);
    }

    if (isCalculating) {
      let attempts = 0;
      while (isCalculating && attempts < 10) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        attempts++;
      }
      if (cachedStats) {
        return res.json(cachedStats);
      }
    }

    cachedStats = await calculateStats();
    res.json(cachedStats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
