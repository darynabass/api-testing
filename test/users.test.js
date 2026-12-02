const request = require('supertest');
const assert = require('node:assert/strict');
require('dotenv').config();

const API_URL = 'https://gorest.co.in/public/v2';
const TOKEN = process.env.GOREST_TOKEN;

let createdUserId;

describe('GoREST API - Users', () => {

    it('should get a list of users', async () => {
        const response = await request(API_URL)
            .get('/users');

        assert.equal(response.status, 200);
        assert.ok(Array.isArray(response.body));

        if (response.body.length > 0) {
            assert.ok(response.body[0].id);
            assert.ok(response.body[0].name);
            assert.ok(response.body[0].email);
            assert.ok(response.body[0].gender);
            assert.ok(response.body[0].status);
        }
    });

    it('should get a single user', async () => {
        const usersResponse = await request(API_URL)
            .get('/users');

        assert.equal(usersResponse.status, 200);
        assert.ok(usersResponse.body.length > 0);

        const userId = usersResponse.body[0].id;

        const response = await request(API_URL)
            .get(`/users/${userId}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.id, userId);
        assert.ok(response.body.name);
        assert.ok(response.body.email);
    });

    it('should return 404 for a non-existing user', async () => {
        const response = await request(API_URL)
            .get('/users/999999999');

        assert.equal(response.status, 404);
    });

    it('should create a new user', async () => {
        const userData = {
            name: 'Test User',
            email: `testuser${Date.now()}@example.com`,
            gender: 'female',
            status: 'active'
        };

        const response = await request(API_URL)
            .post('/users')
            .set('Authorization', `Bearer ${TOKEN}`)
            .send(userData);

        assert.equal(response.status, 201);
        assert.ok(response.body.id);
        assert.equal(response.body.name, userData.name);
        assert.equal(response.body.email, userData.email);
        assert.equal(response.body.gender, userData.gender);
        assert.equal(response.body.status, userData.status);

        createdUserId = response.body.id;
    });

    it('should return 422 when creating a user with invalid data', async () => {
        const response = await request(API_URL)
            .post('/users')
            .set('Authorization', `Bearer ${TOKEN}`)
            .send({
                name: '',
                email: 'invalid-email',
                gender: 'unknown',
                status: 'unknown'
            });

        assert.equal(response.status, 422);
    });

    it('should update an existing user', async () => {
        assert.ok(createdUserId, 'User must be created before updating');

        const response = await request(API_URL)
            .patch(`/users/${createdUserId}`)
            .set('Authorization', `Bearer ${TOKEN}`)
            .send({
                status: 'inactive'
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.id, createdUserId);
        assert.equal(response.body.status, 'inactive');
    });

    it('should return 404 when updating a non-existing user', async () => {
        const response = await request(API_URL)
            .patch('/users/999999999')
            .set('Authorization', `Bearer ${TOKEN}`)
            .send({
                status: 'inactive'
            });

        assert.equal(response.status, 404);
    });

    it('should delete an existing user', async () => {
        assert.ok(createdUserId, 'User must be created before deleting');

        const response = await request(API_URL)
            .delete(`/users/${createdUserId}`)
            .set('Authorization', `Bearer ${TOKEN}`);

        assert.equal(response.status, 204);
    });

    it('should return 404 after deleting a user', async () => {
        const response = await request(API_URL)
            .get(`/users/${createdUserId}`);

        assert.equal(response.status, 404);
    });

});
