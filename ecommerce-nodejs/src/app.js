	const express = require('express');
	const cors = require('cors');
	const path = require('path');
	const { testConnection } = require('./config/database');
	const { syncDatabase } = require('./loaders/sync');
	const apiRoutes = require('./routes');

	const app = express();

	app.use(cors());
	app.use(express.json());

	// serve static files (images, etc.) from /public via /static URL prefix
	app.use('/static', express.static(path.join(__dirname, '..', 'public')));

	// serve frontend-html at root
	const frontendDir = path.join(__dirname, '..', '..', 'frontend-html');
	app.use('/', express.static(frontendDir));
	app.get('/', (req, res) => {
		res.sendFile(path.join(frontendDir, 'index.html'));
	});

	app.get('/health', (req, res) => {
		res.json({ status: 'ok' });
	});

	app.use('/api', apiRoutes);

	// initialize db and test connection on startup
	// fire-and-forget DB readiness (logs errors but doesn't crash server)
	(async () => {
		try {
			await testConnection();
			await syncDatabase();
		} catch (e) {
			console.error('DB init failed:', e.message);
		}
	})();

	module.exports = app;

