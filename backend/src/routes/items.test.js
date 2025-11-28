const request = require('supertest');
const express = require('express');
const fs = require('fs').promises;
const itemsRouter = require('./items');

jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

describe('Items Routes', () => {
  let app;

  const mockItems = [
    { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
    {
      id: 2,
      name: 'Noise Cancelling Headphones',
      category: 'Electronics',
      price: 399,
    },
    { id: 3, name: 'Ultra-Wide Monitor', category: 'Electronics', price: 999 },
    { id: 4, name: 'Ergonomic Chair', category: 'Furniture', price: 799 },
    { id: 5, name: 'Standing Desk', category: 'Furniture', price: 1199 },
  ];

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/items', itemsRouter);

    // Error handler middleware for tests
    app.use((err, req, res, next) => {
      res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
      });
    });

    jest.clearAllMocks();
  });

  describe('GET /api/items', () => {
    it('should return all items with pagination (happy path)', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items').expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.items).toEqual(mockItems);
      expect(response.body.items).toHaveLength(5);
      expect(response.body.pagination.total).toBe(5);
      expect(response.body.pagination.page).toBe(1);
    });

    it('should filter items by search query parameter (q)', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app)
        .get('/api/items?q=laptop')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Laptop Pro');
      expect(response.body.pagination.total).toBe(1);
    });

    it('should filter items case-insensitively', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items?q=CHAIR').expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Ergonomic Chair');
      expect(response.body.pagination.total).toBe(1);
    });

    it('should limit results with limit parameter', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items?limit=2').expect(200);

      expect(response.body.items).toHaveLength(2);
      expect(response.body.items[0].id).toBe(1);
      expect(response.body.items[1].id).toBe(2);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.total).toBe(5);
      expect(response.body.pagination.totalPages).toBe(3);
    });

    it('should combine search and limit parameters', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app)
        .get('/api/items?q=electronics&limit=2')
        .expect(200);

      expect(response.body.items.length).toBeLessThanOrEqual(2);
      expect(
        response.body.items.every(
          (item) =>
            item.name.toLowerCase().includes('electronics') ||
            item.category.toLowerCase() === 'electronics'
        )
      ).toBe(true);
      expect(response.body.pagination.limit).toBe(2);
    });

    it('should handle empty results from search', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app)
        .get('/api/items?q=nonexistent')
        .expect(200);

      expect(response.body.items).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });

    it('should handle file read errors', async () => {
      fs.readFile.mockRejectedValue(new Error('File not found'));

      const response = await request(app).get('/api/items').expect(500);

      expect(response.body).toHaveProperty('message');
    });

    it('should handle pagination with page parameter', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app)
        .get('/api/items?page=2&limit=2')
        .expect(200);

      expect(response.body.items).toHaveLength(2);
      expect(response.body.items[0].id).toBe(3);
      expect(response.body.items[1].id).toBe(4);
      expect(response.body.pagination.page).toBe(2);
      expect(response.body.pagination.totalPages).toBe(3);
      expect(response.body.pagination.hasNextPage).toBe(true);
      expect(response.body.pagination.hasPrevPage).toBe(true);
    });

    it('should search by category as well as name', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app)
        .get('/api/items?q=furniture')
        .expect(200);

      expect(response.body.items.length).toBe(2);
      expect(
        response.body.items.every((item) => item.category === 'Furniture')
      ).toBe(true);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a single item by id (happy path)', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items/1').expect(200);

      expect(response.body).toEqual(mockItems[0]);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe('Laptop Pro');
    });

    it('should return 404 when item not found', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items/999').expect(404);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Item not found');
    });

    it('should handle invalid id format gracefully', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));

      const response = await request(app).get('/api/items/abc').expect(404);

      expect(response.body).toHaveProperty('message');
    });

    it('should handle file read errors', async () => {
      fs.readFile.mockRejectedValue(new Error('File read error'));

      const response = await request(app).get('/api/items/1').expect(500);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item (happy path)', async () => {
      const newItem = {
        name: 'Wireless Mouse',
        category: 'Electronics',
        price: 49,
      };

      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));
      fs.writeFile.mockResolvedValue();

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);

      expect(response.body).toMatchObject(newItem);
      expect(response.body).toHaveProperty('id');
      expect(typeof response.body.id).toBe('number');

      // Verify writeFile was called with updated data
      expect(fs.writeFile).toHaveBeenCalledTimes(1);
      const writeCall = fs.writeFile.mock.calls[0][1];
      const writtenData = JSON.parse(writeCall);
      expect(writtenData).toHaveLength(mockItems.length + 1);
      expect(writtenData[writtenData.length - 1]).toMatchObject(newItem);
    });

    it('should assign a timestamp-based id to new items', async () => {
      const newItem = {
        name: 'Keyboard',
        category: 'Electronics',
        price: 99,
      };

      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));
      fs.writeFile.mockResolvedValue();

      const beforeTime = Date.now();
      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);
      const afterTime = Date.now();

      expect(response.body.id).toBeGreaterThanOrEqual(beforeTime);
      expect(response.body.id).toBeLessThanOrEqual(afterTime);
    });

    it('should handle file read errors during creation', async () => {
      const newItem = {
        name: 'Test Item',
        category: 'Test',
        price: 10,
      };

      fs.readFile.mockRejectedValue(new Error('File read error'));

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(500);

      expect(response.body).toHaveProperty('message');
      expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should handle file write errors during creation', async () => {
      const newItem = {
        name: 'Test Item',
        category: 'Test',
        price: 10,
      };

      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));
      fs.writeFile.mockRejectedValue(new Error('File write error'));

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(500);

      expect(response.body).toHaveProperty('message');
    });

    it('should preserve existing items when adding new one', async () => {
      const newItem = {
        name: 'New Item',
        category: 'Category',
        price: 100,
      };

      fs.readFile.mockResolvedValue(JSON.stringify(mockItems));
      fs.writeFile.mockResolvedValue();

      await request(app).post('/api/items').send(newItem).expect(201);

      const writeCall = fs.writeFile.mock.calls[0][1];
      const writtenData = JSON.parse(writeCall);

      // Verify all original items are still there
      mockItems.forEach((originalItem, index) => {
        expect(writtenData[index]).toMatchObject(originalItem);
      });
    });
  });
});
