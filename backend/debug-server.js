console.log('🚀 Starting debug server...');

try {
  console.log('📦 Importing express...');
  const express = await import('express');
  console.log('✅ Express imported successfully');

  console.log('📦 Importing cors...');
  const cors = await import('cors');
  console.log('✅ CORS imported successfully');

  console.log('📦 Importing dotenv...');
  const dotenv = await import('dotenv');
  console.log('✅ Dotenv imported successfully');

  console.log('🔧 Loading environment variables...');
  dotenv.default.config();
  console.log('✅ Environment variables loaded');

  console.log('📦 Importing database...');
  await import('./src/database.js');
  console.log('✅ Database imported and initialized');

  console.log('🏗️ Creating Express app...');
  const app = express.default();
  const PORT = process.env.PORT || 5000;

  console.log('🔧 Setting up middleware...');
  app.use(cors.default({
    origin: 'http://localhost:5173',
    credentials: true
  }));
  app.use(express.default.json());

  console.log('🛣️ Setting up routes...');
  app.get('/api/health', (req, res) => {
    res.json({ 
      success: true, 
      message: 'Debug server is working!',
      timestamp: new Date().toISOString()
    });
  });

  console.log('🚀 Starting server...');
  app.listen(PORT, () => {
    console.log(`✅ Debug server running on port ${PORT}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
  });

} catch (error) {
  console.error('❌ Server startup failed:', error);
  console.error('Stack trace:', error.stack);
  process.exit(1);
}
