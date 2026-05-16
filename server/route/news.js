const express = require('express');
const router = express.Router();
const Parser = require('rss-parser');

const parser = new Parser();

router.get('/', async (req, res) => {
  try {
    const region = req.query.region || 'global';
    
    const searchQuery = encodeURIComponent(`"climate change" OR "carbon emissions" ${region}`);
    const feedUrl = `https://news.google.com/rss/search?q=${searchQuery}&hl=en-US&gl=US&ceid=US:en`;

    const feed = await parser.parseURL(feedUrl);

    const articles = feed.items.slice(0, 6).map(item => {
      const titleParts = item.title.split(' - ');
      const sourceName = titleParts.length > 1 ? titleParts.pop() : 'News Source';
      const cleanTitle = titleParts.join(' - ');

      return {
        title: cleanTitle,
        description: item.contentSnippet || 'Click to read the full story...',
        url: item.link,
        source: { name: sourceName },
        publishedAt: item.isoDate || item.pubDate,
        image: null 
      };
    });

    res.json(articles);
  } catch (err) {
    console.error("Error fetching news via RSS:", err.message);
    res.status(500).json({ message: 'Failed to fetch regional news' });
  }
});

module.exports = router;