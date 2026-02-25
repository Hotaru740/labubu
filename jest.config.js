module.exports = {
  preset: 'ts-jest',
  
  testEnvironment: 'node',
  

  roots: ['<rootDir>'],
  
  testMatch: [
    '**/__tests__/**/*.+(ts|tsx|js)',
    '**/?(*.)+(spec|test).+(ts|tsx|js)'
  ],
  
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  transformIgnorePatterns: ['/node_modules/'],
  
  verbose: true,
  
  clearMocks: true,
  
  collectCoverage: true,
  
  coverageDirectory: 'coverage',
  
  collectCoverageFrom: [
    '**/*.{ts,tsx}',
    '!**/node_modules/**',
    '!**/coverage/**',
    '!**/*.config.js',
    '!**/*.test.ts'
  ],
  
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};