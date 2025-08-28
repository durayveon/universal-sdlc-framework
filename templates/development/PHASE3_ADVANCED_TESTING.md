# 🧪 Phase 3: Advanced Testing Frameworks

**Version:** 2.0  
**Target Score:** 90/100  
**Focus:** Edge case testing, property-based testing, mutation testing, contract testing, and performance validation

## 🎯 Overview

This framework implements comprehensive testing strategies that go beyond basic unit tests to ensure bulletproof code quality, edge case coverage, and performance validation.

## 🏗️ Testing Strategy Architecture

```
Testing Pyramid (Advanced)
    ┌─────────────────────────┐
    │     E2E Tests (5%)      │ ← Visual, User Journey, Cross-browser
    │─────────────────────────│
    │  Integration (15%)      │ ← Contract, API, Database, External Services  
    │─────────────────────────│
    │   Unit Tests (80%)      │ ← Property-based, Mutation, Edge case, Mock
    └─────────────────────────┘

Supporting Testing Types:
- Performance Testing (Load, Stress, Spike)
- Security Testing (Vulnerability, Penetration)
- Accessibility Testing (WCAG, Screen readers)
- Visual Regression Testing (UI components)
- Chaos Engineering (Resilience testing)
```

## 🔬 1. Edge Case Testing Strategies

### **Edge Case Testing Framework**

#### **Edge Case Categories:**
```typescript
/**
 * Comprehensive edge case testing framework
 * Tests boundary conditions, null values, extreme inputs, and error scenarios
 */

// Edge Case Test Categories
const EDGE_CASE_CATEGORIES = {
  BOUNDARY_VALUES: [
    'empty_string',
    'max_integer',
    'min_integer', 
    'float_precision_limits',
    'unicode_edge_cases',
    'array_size_limits'
  ],
  NULL_UNDEFINED: [
    'null_values',
    'undefined_values',
    'empty_arrays',
    'empty_objects',
    'missing_properties'
  ],
  SECURITY_EDGE_CASES: [
    'sql_injection_attempts',
    'xss_payload_inputs',
    'buffer_overflow_attempts',
    'path_traversal_attempts',
    'command_injection_attempts'
  ],
  DATA_TYPE_EDGE_CASES: [
    'type_coercion_scenarios',
    'unexpected_data_types',
    'malformed_json',
    'invalid_encoding',
    'circular_references'
  ]
};

// Edge Case Test Generator
class EdgeCaseTestGenerator {
  static generateBoundaryTests(field: string, dataType: 'string' | 'number' | 'array') {
    const tests = [];
    
    switch (dataType) {
      case 'string':
        tests.push(
          { case: 'empty_string', input: '', expected: 'handled_gracefully' },
          { case: 'single_char', input: 'a', expected: 'valid_processing' },
          { case: 'max_length', input: 'a'.repeat(10000), expected: 'length_validation' },
          { case: 'unicode_chars', input: '🚀🎉💥', expected: 'unicode_support' },
          { case: 'sql_injection', input: "'; DROP TABLE users;--", expected: 'sanitized' },
          { case: 'script_tag', input: '<script>alert("xss")</script>', expected: 'escaped' }
        );
        break;
        
      case 'number':
        tests.push(
          { case: 'zero', input: 0, expected: 'zero_handling' },
          { case: 'negative', input: -1, expected: 'negative_handling' },
          { case: 'max_safe_integer', input: Number.MAX_SAFE_INTEGER, expected: 'large_number_handling' },
          { case: 'infinity', input: Infinity, expected: 'infinity_handling' },
          { case: 'nan', input: NaN, expected: 'nan_handling' },
          { case: 'float_precision', input: 0.1 + 0.2, expected: 'precision_handling' }
        );
        break;
        
      case 'array':
        tests.push(
          { case: 'empty_array', input: [], expected: 'empty_handling' },
          { case: 'single_item', input: ['item'], expected: 'single_item_processing' },
          { case: 'large_array', input: new Array(10000).fill('item'), expected: 'performance_acceptable' },
          { case: 'mixed_types', input: [1, 'string', null, {}], expected: 'type_validation' },
          { case: 'nested_arrays', input: [[[]]], expected: 'nested_handling' }
        );
        break;
    }
    
    return tests;
  }
}
```

#### **Edge Case Test Implementation (Jest):**
```javascript
describe('Edge Case Testing: User Authentication', () => {
  describe('Boundary Value Testing', () => {
    const boundaryTests = [
      { name: 'empty email', email: '', password: 'valid123', expectError: true },
      { name: 'max length email', email: 'a'.repeat(254) + '@example.com', password: 'valid123', expectError: false },
      { name: 'invalid email format', email: 'not-an-email', password: 'valid123', expectError: true },
      { name: 'email with unicode', email: 'üser@example.com', password: 'valid123', expectError: false },
      { name: 'minimum password length', email: 'user@example.com', password: 'a'.repeat(8), expectError: false },
      { name: 'maximum password length', email: 'user@example.com', password: 'a'.repeat(128), expectError: false },
      { name: 'password too short', email: 'user@example.com', password: '123', expectError: true },
      { name: 'password too long', email: 'user@example.com', password: 'a'.repeat(129), expectError: true }
    ];
    
    test.each(boundaryTests)('$name', async ({ email, password, expectError }) => {
      const result = await authService.authenticate(email, password);
      
      if (expectError) {
        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      } else {
        expect(result.success).toBe(true);
        expect(result.token).toBeDefined();
      }
    });
  });
  
  describe('Security Edge Cases', () => {
    const securityTests = [
      { name: 'SQL injection in email', email: "user@example.com'; DROP TABLE users;--", password: 'test123' },
      { name: 'XSS in email', email: '<script>alert("xss")</script>@example.com', password: 'test123' },
      { name: 'NoSQL injection in password', password: { $gt: "" }, email: 'user@example.com' },
      { name: 'Command injection in password', password: '; rm -rf /', email: 'user@example.com' },
      { name: 'LDAP injection', email: 'user)(objectClass=*))(&(objectClass=void', password: 'test123' }
    ];
    
    test.each(securityTests)('prevents $name', async ({ email, password }) => {
      const result = await authService.authenticate(email, password);
      
      // Should fail gracefully without system compromise
      expect(result.success).toBe(false);
      expect(result.error).toContain('validation');
      
      // Verify no side effects occurred
      const userCount = await User.count();
      expect(userCount).toBeGreaterThan(0); // Database should be intact
    });
  });
  
  describe('Null/Undefined Edge Cases', () => {
    const nullTests = [
      { name: 'null email', email: null, password: 'test123' },
      { name: 'undefined email', email: undefined, password: 'test123' },
      { name: 'null password', email: 'user@example.com', password: null },
      { name: 'undefined password', email: 'user@example.com', password: undefined },
      { name: 'both null', email: null, password: null },
      { name: 'empty object as email', email: {}, password: 'test123' },
      { name: 'array as password', email: 'user@example.com', password: ['password'] }
    ];
    
    test.each(nullTests)('handles $name gracefully', async ({ email, password }) => {
      const result = await authService.authenticate(email, password);
      
      expect(result.success).toBe(false);
      expect(result.error).toMatch(/validation|required|invalid/i);
      expect(() => result).not.toThrow(); // Should not throw exceptions
    });
  });
});
```

## ⚡ 2. Property-Based Testing

### **Property-Based Testing with fast-check (JavaScript/TypeScript):**
```typescript
import fc from 'fast-check';

describe('Property-Based Testing: Data Processing', () => {
  describe('User Data Validation Properties', () => {
    test('email validation is consistent', () => {
      fc.assert(
        fc.property(
          fc.emailAddress(),
          (email) => {
            const isValid1 = validateEmail(email);
            const isValid2 = validateEmail(email);
            
            // Property: Validation should be deterministic
            expect(isValid1).toBe(isValid2);
            
            // Property: Valid emails should contain @ and domain
            if (isValid1) {
              expect(email).toContain('@');
              expect(email.split('@')[1]).toContain('.');
            }
          }
        ),
        { numRuns: 1000 }
      );
    });
    
    test('password hashing is always different for same input', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 8, maxLength: 50 }),
          (password) => {
            const hash1 = hashPassword(password);
            const hash2 = hashPassword(password);
            
            // Property: Same password should produce different hashes (salt)
            expect(hash1).not.toBe(hash2);
            
            // Property: Both hashes should verify successfully
            expect(verifyPassword(password, hash1)).toBe(true);
            expect(verifyPassword(password, hash2)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
    
    test('user creation is idempotent for unique emails', () => {
      fc.assert(
        fc.property(
          fc.record({
            email: fc.emailAddress(),
            name: fc.string({ minLength: 1, maxLength: 100 }),
            age: fc.integer({ min: 13, max: 120 })
          }),
          async (userData) => {
            // Clear any existing user
            await User.deleteMany({ email: userData.email });
            
            const user1 = await createUser(userData);
            const user2 = await createUser(userData);
            
            // Property: Second creation should fail (unique email)
            expect(user1.success).toBe(true);
            expect(user2.success).toBe(false);
            expect(user2.error).toContain('email already exists');
          }
        ),
        { numRuns: 50 }
      );
    });
  });
  
  describe('API Response Properties', () => {
    test('pagination always returns consistent structure', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),  // limit
          fc.integer({ min: 0, max: 1000 }), // offset
          async (limit, offset) => {
            const response = await api.getUsers({ limit, offset });
            
            // Property: Response structure is always consistent
            expect(response).toHaveProperty('data');
            expect(response).toHaveProperty('pagination');
            expect(Array.isArray(response.data)).toBe(true);
            
            // Property: Pagination metadata is accurate
            expect(response.pagination.limit).toBe(limit);
            expect(response.pagination.offset).toBe(offset);
            expect(response.data.length).toBeLessThanOrEqual(limit);
            
            // Property: All users have required fields
            response.data.forEach(user => {
              expect(user).toHaveProperty('id');
              expect(user).toHaveProperty('email');
              expect(user).toHaveProperty('name');
            });
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
```

### **Property-Based Testing with Hypothesis (Python):**
```python
from hypothesis import given, strategies as st, assume
import pytest

class TestUserDataProcessing:
    @given(email=st.emails())
    def test_email_validation_consistency(self, email):
        """Property: Email validation should be deterministic"""
        result1 = validate_email(email)
        result2 = validate_email(email)
        
        assert result1 == result2
        
        if result1:
            assert '@' in email
            assert '.' in email.split('@')[1]
    
    @given(password=st.text(min_size=8, max_size=50))
    def test_password_hashing_properties(self, password):
        """Property: Password hashing should be secure and consistent"""
        assume(len(password.strip()) >= 8)  # Skip invalid passwords
        
        hash1 = hash_password(password)
        hash2 = hash_password(password)
        
        # Different salts should produce different hashes
        assert hash1 != hash2
        
        # Both should verify correctly
        assert verify_password(password, hash1)
        assert verify_password(password, hash2)
        
        # Wrong password should not verify
        assert not verify_password(password + "wrong", hash1)
    
    @given(
        name=st.text(min_size=1, max_size=100),
        age=st.integers(min_value=13, max_value=120),
        email=st.emails()
    )
    def test_user_creation_properties(self, name, age, email):
        """Property: User creation should validate all constraints"""
        user_data = {
            'name': name,
            'age': age, 
            'email': email
        }
        
        result = create_user(user_data)
        
        if result.success:
            assert result.user.name == name.strip()
            assert result.user.age == age
            assert result.user.email.lower() == email.lower()
            assert result.user.created_at is not None
        else:
            # If failed, should have meaningful error
            assert result.error is not None
            assert len(result.error) > 0

    @given(
        limit=st.integers(min_value=1, max_value=100),
        offset=st.integers(min_value=0, max_value=1000)
    )
    def test_pagination_properties(self, limit, offset):
        """Property: Pagination should always return consistent structure"""
        response = get_users(limit=limit, offset=offset)
        
        # Structure properties
        assert 'data' in response
        assert 'pagination' in response
        assert isinstance(response['data'], list)
        
        # Constraint properties
        assert len(response['data']) <= limit
        assert response['pagination']['limit'] == limit
        assert response['pagination']['offset'] == offset
        
        # Data integrity properties
        for user in response['data']:
            assert 'id' in user
            assert 'email' in user
            assert 'name' in user
            assert isinstance(user['email'], str)
            assert '@' in user['email']
```

## 🧬 3. Mutation Testing

### **Mutation Testing Configuration (Stryker.js):**
```javascript
// stryker.conf.json
{
  "packageManager": "npm",
  "reporters": ["html", "clear-text", "progress", "json"],
  "testRunner": "jest",
  "jest": {
    "projectType": "custom",
    "configFile": "jest.config.js",
    "enableFindRelatedTests": true
  },
  "coverageAnalysis": "perTest",
  "mutationScoreThreshold": 85,
  "thresholds": {
    "high": 85,
    "low": 70,
    "break": 60
  },
  "mutate": [
    "src/**/*.js",
    "src/**/*.ts",
    "!src/**/*.test.js",
    "!src/**/*.test.ts",
    "!src/**/*.spec.js",
    "!src/**/*.spec.ts"
  ],
  "ignorePatterns": [
    "src/config/**",
    "src/migrations/**",
    "src/seeds/**"
  ],
  "mutators": {
    "ArithmeticOperator": true,
    "ArrayDeclaration": true,
    "ArrowFunction": true,
    "Block": true,
    "BooleanLiteral": true,
    "ConditionalExpression": true,
    "EqualityOperator": true,
    "LogicalOperator": true,
    "MethodExpression": true,
    "ObjectLiteral": true,
    "StringLiteral": true,
    "UnaryOperator": true,
    "UpdateOperator": true
  },
  "plugins": [
    "@stryker-mutator/core",
    "@stryker-mutator/jest-runner",
    "@stryker-mutator/typescript-checker"
  ],
  "checkers": ["typescript"],
  "tsconfigFile": "tsconfig.json",
  "buildCommand": "npm run build",
  "maxConcurrentTestRunners": 4,
  "timeoutMS": 60000,
  "maxTestRunnerReuse": 0
}
```

### **Mutation Testing Examples:**
```typescript
// Original function to be mutation tested
function calculateDiscount(price: number, discountPercent: number): number {
  if (price <= 0) {
    throw new Error('Price must be positive');
  }
  
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount must be between 0 and 100');
  }
  
  const discount = price * (discountPercent / 100);
  return price - discount;
}

// Comprehensive test suite that kills mutations
describe('Mutation Testing: Discount Calculator', () => {
  test('calculates discount correctly for valid inputs', () => {
    expect(calculateDiscount(100, 20)).toBe(80);
    expect(calculateDiscount(50, 10)).toBe(45);
    expect(calculateDiscount(200, 0)).toBe(200);
  });
  
  test('handles boundary values', () => {
    expect(calculateDiscount(0.01, 50)).toBe(0.005);
    expect(calculateDiscount(1000, 100)).toBe(0);
    expect(calculateDiscount(100, 0.5)).toBe(99.5);
  });
  
  test('throws error for invalid price', () => {
    expect(() => calculateDiscount(0, 20)).toThrow('Price must be positive');
    expect(() => calculateDiscount(-10, 20)).toThrow('Price must be positive');
  });
  
  test('throws error for invalid discount', () => {
    expect(() => calculateDiscount(100, -1)).toThrow('Discount must be between 0 and 100');
    expect(() => calculateDiscount(100, 101)).toThrow('Discount must be between 0 and 100');
  });
  
  // These tests are specifically designed to kill common mutations:
  
  test('kills arithmetic operator mutations', () => {
    // Will kill mutations: price + discount, price * discount, etc.
    expect(calculateDiscount(100, 10)).toBe(90); // Not 110, 1000, etc.
  });
  
  test('kills conditional boundary mutations', () => {
    // Will kill mutations: < -> <=, > -> >=
    expect(() => calculateDiscount(0, 20)).toThrow();  // = 0 should throw
    expect(() => calculateDiscount(100, 100.1)).toThrow(); // > 100 should throw
  });
  
  test('kills logical operator mutations', () => {
    // Will kill mutations: && -> ||, < -> >=
    expect(() => calculateDiscount(100, -0.1)).toThrow(); // Just below 0
    expect(() => calculateDiscount(100, 100.1)).toThrow(); // Just above 100
  });
});
```

## 📋 4. Contract Testing

### **Contract Testing with Pact (Consumer-Provider):**
```typescript
// Consumer test (Frontend testing Backend API)
import { Pact } from '@pact-foundation/pact';
import { UserApiClient } from '../src/api/users';

describe('User API Contract Tests', () => {
  const provider = new Pact({
    consumer: 'frontend-app',
    provider: 'user-api',
    port: 1234,
    log: path.resolve(process.cwd(), 'logs', 'pact.log'),
    dir: path.resolve(process.cwd(), 'pacts'),
    logLevel: 'INFO'
  });
  
  beforeAll(() => provider.setup());
  afterEach(() => provider.verify());
  afterAll(() => provider.finalize());
  
  describe('GET /users/:id', () => {
    test('should return user details for valid ID', async () => {
      // Define expected interaction
      const expectedUser = {
        id: '123',
        email: 'user@example.com',
        name: 'John Doe',
        createdAt: '2024-01-15T10:30:00Z'
      };
      
      await provider.addInteraction({
        state: 'user with ID 123 exists',
        uponReceiving: 'a request for user 123',
        withRequest: {
          method: 'GET',
          path: '/users/123',
          headers: {
            'Authorization': Matchers.like('Bearer token123'),
            'Content-Type': 'application/json'
          }
        },
        willRespondWith: {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          },
          body: expectedUser
        }
      });
      
      // Test the actual API client
      const client = new UserApiClient('http://localhost:1234');
      const user = await client.getUser('123', 'token123');
      
      expect(user).toEqual(expectedUser);
    });
    
    test('should return 404 for non-existent user', async () => {
      await provider.addInteraction({
        state: 'user with ID 999 does not exist',
        uponReceiving: 'a request for non-existent user 999',
        withRequest: {
          method: 'GET',
          path: '/users/999',
          headers: {
            'Authorization': Matchers.like('Bearer token123'),
            'Content-Type': 'application/json'
          }
        },
        willRespondWith: {
          status: 404,
          headers: {
            'Content-Type': 'application/json'
          },
          body: {
            error: 'User not found'
          }
        }
      });
      
      const client = new UserApiClient('http://localhost:1234');
      await expect(client.getUser('999', 'token123')).rejects.toThrow('User not found');
    });
  });
  
  describe('POST /users', () => {
    test('should create user with valid data', async () => {
      const newUser = {
        email: 'newuser@example.com',
        name: 'Jane Doe',
        password: 'securePassword123'
      };
      
      const createdUser = {
        id: Matchers.uuid(),
        email: newUser.email,
        name: newUser.name,
        createdAt: Matchers.iso8601DateTime()
      };
      
      await provider.addInteraction({
        state: 'no user with email newuser@example.com exists',
        uponReceiving: 'a request to create a new user',
        withRequest: {
          method: 'POST',
          path: '/users',
          headers: {
            'Authorization': Matchers.like('Bearer token123'),
            'Content-Type': 'application/json'
          },
          body: newUser
        },
        willRespondWith: {
          status: 201,
          headers: {
            'Content-Type': 'application/json'
          },
          body: createdUser
        }
      });
      
      const client = new UserApiClient('http://localhost:1234');
      const result = await client.createUser(newUser, 'token123');
      
      expect(result.email).toBe(newUser.email);
      expect(result.name).toBe(newUser.name);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
    });
  });
});

// Provider verification test (Backend verifying it meets contracts)
// provider.test.js
import { Verifier } from '@pact-foundation/pact';
import path from 'path';

describe('User API Provider Tests', () => {
  test('should satisfy consumer contracts', () => {
    const opts = {
      provider: 'user-api',
      providerBaseUrl: 'http://localhost:3000',
      pactUrls: [
        path.resolve(__dirname, '../pacts/frontend-app-user-api.json')
      ],
      stateHandlers: {
        'user with ID 123 exists': () => {
          // Set up test data: create user with ID 123
          return UserService.createTestUser({
            id: '123',
            email: 'user@example.com',
            name: 'John Doe'
          });
        },
        'user with ID 999 does not exist': () => {
          // Ensure user 999 doesn't exist
          return UserService.deleteTestUser('999');
        },
        'no user with email newuser@example.com exists': () => {
          // Ensure clean state for user creation
          return UserService.deleteTestUserByEmail('newuser@example.com');
        }
      },
      requestFilter: (req, res, next) => {
        // Add authentication token for testing
        req.headers.authorization = 'Bearer valid-test-token';
        next();
      }
    };
    
    return new Verifier(opts).verifyProvider();
  });
});
```

## 📊 5. Visual Regression Testing

### **Visual Regression Testing with Percy/Playwright:**
```typescript
// visual.test.ts
import { test, expect } from '@playwright/test';
import percySnapshot from '@percy/playwright';

describe('Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set up consistent testing environment
    await page.setViewportSize({ width: 1280, height: 720 });
  });
  
  test('login page visual regression', async ({ page }) => {
    await page.goto('/login');
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Take visual snapshot
    await percySnapshot(page, 'Login Page - Default State');
    
    // Test error states
    await page.fill('[data-testid="email"]', 'invalid-email');
    await page.fill('[data-testid="password"]', 'short');
    await page.click('[data-testid="submit"]');
    
    await page.waitForSelector('[data-testid="error-message"]');
    await percySnapshot(page, 'Login Page - Validation Errors');
    
    // Test loading state
    await page.fill('[data-testid="email"]', 'user@example.com');
    await page.fill('[data-testid="password"]', 'validpassword');
    
    // Intercept and delay the API call to capture loading state
    await page.route('/api/auth/login', async route => {
      await page.waitForTimeout(1000); // Delay to capture loading state
      await route.continue();
    });
    
    await page.click('[data-testid="submit"]');
    await page.waitForSelector('[data-testid="loading-spinner"]');
    await percySnapshot(page, 'Login Page - Loading State');
  });
  
  test('dashboard responsive visual regression', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Desktop view
    await page.setViewportSize({ width: 1920, height: 1080 });
    await percySnapshot(page, 'Dashboard - Desktop');
    
    // Tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await percySnapshot(page, 'Dashboard - Tablet');
    
    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await percySnapshot(page, 'Dashboard - Mobile');
  });
  
  test('component library visual regression', async ({ page }) => {
    const components = [
      'buttons',
      'forms',
      'modals',
      'cards',
      'navigation',
      'charts'
    ];
    
    for (const component of components) {
      await page.goto(`/storybook/?path=/story/components-${component}`);
      await page.waitForLoadState('networkidle');
      await percySnapshot(page, `Component Library - ${component}`);
    }
  });
});
```

## ⚡ 6. Performance Testing

### **Performance Testing with Artillery:**
```yaml
# artillery-config.yml
config:
  target: 'https://api.example.com'
  phases:
    - duration: 60
      arrivalRate: 5
      name: "Warm up"
    - duration: 120
      arrivalRate: 10
      rampTo: 50
      name: "Ramp up load"
    - duration: 300
      arrivalRate: 50
      name: "Sustained load"
    - duration: 60
      arrivalRate: 50
      rampTo: 0
      name: "Ramp down"
  http:
    timeout: 10
  processor: "./test-processor.js"
  variables:
    auth_token:
      - "token1"
      - "token2" 
      - "token3"

scenarios:
  - name: "User Authentication Flow"
    weight: 30
    flow:
      - post:
          url: "/auth/login"
          json:
            email: "user{{ $randomInt(1, 1000) }}@example.com"
            password: "testpassword123"
          capture:
            - json: "$.token"
              as: "auth_token"
          expect:
            - statusCode: 200
            - contentType: json
            - hasProperty: token
      
      - get:
          url: "/profile"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          expect:
            - statusCode: 200
            - hasProperty: user
      
      - think: 5

  - name: "API CRUD Operations"
    weight: 50
    flow:
      - post:
          url: "/users"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          json:
            name: "Test User {{ $randomString() }}"
            email: "test{{ $randomInt(1, 10000) }}@example.com"
          capture:
            - json: "$.id"
              as: "user_id"
          expect:
            - statusCode: 201
            - hasProperty: id
      
      - get:
          url: "/users/{{ user_id }}"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          expect:
            - statusCode: 200
            - hasProperty: name
      
      - put:
          url: "/users/{{ user_id }}"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          json:
            name: "Updated User {{ $randomString() }}"
          expect:
            - statusCode: 200
      
      - delete:
          url: "/users/{{ user_id }}"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          expect:
            - statusCode: 204

  - name: "Database Heavy Operations"
    weight: 20
    flow:
      - get:
          url: "/reports/analytics"
          headers:
            Authorization: "Bearer {{ auth_token }}"
          qs:
            start_date: "2024-01-01"
            end_date: "2024-12-31"
            groupBy: "month"
          expect:
            - statusCode: 200
            - contentType: json
```

### **Performance Test Analysis Script:**
```javascript
// test-processor.js
module.exports = {
  beforeRequestHooks: [
    (requestParams, context, ee, next) => {
      // Add custom headers or modify request
      requestParams.headers = requestParams.headers || {};
      requestParams.headers['X-Test-Run-ID'] = context.vars.test_run_id;
      return next();
    }
  ],
  
  afterResponseHooks: [
    (requestParams, response, context, ee, next) => {
      // Track custom metrics
      const responseTime = response.timings.phases.total;
      
      if (responseTime > 1000) {
        ee.emit('counter', 'slow_responses', 1);
      }
      
      if (response.statusCode >= 400) {
        ee.emit('counter', 'error_responses', 1);
        console.log(`Error response: ${response.statusCode} for ${requestParams.url}`);
      }
      
      return next();
    }
  ],
  
  customMetrics: {
    // Track database query performance
    trackDbPerformance: (context, events, done) => {
      events.on('response', (data) => {
        const dbTime = data.response.headers['x-db-query-time'];
        if (dbTime) {
          events.emit('histogram', 'db_query_time', parseFloat(dbTime));
        }
      });
      done();
    },
    
    // Track memory usage
    trackMemoryUsage: (context, events, done) => {
      events.on('response', (data) => {
        const memUsage = data.response.headers['x-memory-usage'];
        if (memUsage) {
          events.emit('histogram', 'memory_usage_mb', parseFloat(memUsage));
        }
      });
      done();
    }
  },
  
  // Performance assertions
  performanceChecks: {
    maxResponseTime: 2000,    // 2 seconds
    maxErrorRate: 1,          // 1% error rate
    minThroughput: 100,       // 100 RPS minimum
    maxMemoryUsage: 512,      // 512MB max memory
    maxDbQueryTime: 100       // 100ms max DB query
  }
};
```

## 🔧 Testing Infrastructure & CI Integration

### **GitHub Actions Testing Pipeline:**
```yaml
# .github/workflows/comprehensive-testing.yml
name: Comprehensive Testing Pipeline

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main, develop]

jobs:
  unit-and-integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: testpass
          POSTGRES_DB: testdb
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run lint
        run: npm run lint
      
      - name: Run type check
        run: npm run typecheck
      
      - name: Run unit tests with coverage
        run: npm run test:unit -- --coverage
        env:
          NODE_ENV: test
          DATABASE_URL: postgresql://postgres:testpass@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          NODE_ENV: test
          DATABASE_URL: postgresql://postgres:testpass@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
          flags: unittests
          name: codecov-umbrella

  mutation-testing:
    runs-on: ubuntu-latest
    needs: unit-and-integration-tests
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run mutation testing
        run: npm run test:mutation
        env:
          STRYKER_DASHBOARD_API_KEY: ${{ secrets.STRYKER_DASHBOARD_API_KEY }}

  property-based-testing:
    runs-on: ubuntu-latest
    needs: unit-and-integration-tests
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run property-based tests
        run: npm run test:property
        env:
          FC_NUM_RUNS: 1000
          FC_TIMEOUT: 30000

  contract-testing:
    runs-on: ubuntu-latest
    needs: unit-and-integration-tests
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run contract tests (consumer)
        run: npm run test:contract:consumer
      
      - name: Publish consumer contracts
        run: npm run pact:publish
        env:
          PACT_BROKER_BASE_URL: ${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}

  e2e-and-visual-testing:
    runs-on: ubuntu-latest
    needs: unit-and-integration-tests
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Start application
        run: |
          npm run build
          npm start &
          npx wait-on http://localhost:3000
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Run visual regression tests
        run: npm run test:visual
        env:
          PERCY_TOKEN: ${{ secrets.PERCY_TOKEN }}
      
      - name: Upload E2E artifacts
        uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: e2e-artifacts
          path: |
            test-results/
            playwright-report/

  performance-testing:
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install Artillery
        run: npm install -g artillery@latest
      
      - name: Run performance tests
        run: |
          artillery run test/performance/load-test.yml \
            --output performance-results.json
      
      - name: Generate performance report
        run: |
          artillery report performance-results.json \
            --output performance-report.html
      
      - name: Upload performance results
        uses: actions/upload-artifact@v3
        with:
          name: performance-report
          path: |
            performance-results.json
            performance-report.html
```

## 📝 Claude Code Prompts for Testing

### **Prompt 1: Comprehensive Testing Suite Creation**
```
Task("Create comprehensive testing suite", "
Generate a complete testing framework for [PROJECT_NAME] with these requirements:

TESTING SCOPE:
- Unit tests with 95%+ code coverage
- Integration tests for all API endpoints and database operations
- Edge case testing for boundary conditions and security vulnerabilities
- Property-based testing for data validation and business logic
- Contract testing between frontend/backend and external services
- Visual regression testing for UI components
- Performance testing for API endpoints and database queries

TESTING STRATEGIES:
- Jest/Vitest for unit and integration tests
- Playwright for E2E and visual testing
- fast-check for property-based testing in TypeScript
- Pact for contract testing
- Artillery for performance testing
- Stryker for mutation testing

QUALITY STANDARDS:
- Minimum 95% code coverage
- Mutation testing score >85%
- All edge cases covered (null, undefined, boundary values)
- Security test cases for injection attacks
- Performance tests with SLA validation
- Visual regression tests for all UI components

DELIVERABLES:
1. Complete test suite structure and configuration
2. Test utilities and helper functions
3. Mock data generators and test fixtures
4. CI/CD pipeline integration with quality gates
5. Test documentation with examples and best practices

Focus on production-ready testing that catches bugs before deployment.
", "general-purpose")
```

### **Prompt 2: Edge Case and Security Testing**
```
Task("Generate edge case and security testing", "
Create comprehensive edge case and security tests for [FEATURE_NAME]:

EDGE CASE TESTING:
- Boundary value testing (min/max values, empty inputs, null/undefined)
- Data type edge cases (type coercion, malformed data, circular references)
- Performance edge cases (large datasets, memory limits, timeout scenarios)
- Concurrency edge cases (race conditions, deadlocks, resource contention)
- Network edge cases (timeouts, connection failures, partial responses)

SECURITY TESTING:
- Injection attacks (SQL, NoSQL, LDAP, Command, XSS)
- Authentication bypass attempts
- Authorization privilege escalation
- Rate limiting and brute force protection
- Input validation and sanitization
- CSRF and session management attacks

TEST IMPLEMENTATION:
- Parameterized tests for boundary values
- Security payload test cases
- Property-based testing for input validation
- Fuzz testing for unexpected inputs
- Error handling verification

DELIVERABLES:
1. Comprehensive edge case test suite
2. Security vulnerability test cases
3. Automated security scanning integration
4. Performance stress testing
5. Documentation of security test scenarios

Ensure all tests verify proper error handling without system compromise.
", "general-purpose")
```

### **Prompt 3: Performance and Contract Testing**
```
Task("Implement performance and contract testing", "
Create performance benchmarks and contract testing for [API_NAME]:

PERFORMANCE TESTING SCOPE:
- Load testing (normal user load simulation)
- Stress testing (beyond normal capacity)
- Spike testing (sudden traffic increases)  
- Volume testing (large amounts of data)
- Endurance testing (extended time periods)
- Database performance testing (query optimization)

CONTRACT TESTING SCOPE:
- Consumer contracts (frontend expectations)
- Provider verification (backend compliance)
- Schema evolution testing (breaking changes)
- Cross-service integration contracts
- Third-party API contracts

PERFORMANCE REQUIREMENTS:
- API response times <500ms (95th percentile)
- Database queries <100ms average
- Memory usage <512MB under normal load
- Support 1000 concurrent users
- 99.9% uptime during tests

CONTRACT REQUIREMENTS:
- All API endpoints documented with OpenAPI
- Consumer-driven contract tests
- Breaking change detection
- Version compatibility testing
- Integration testing with real services

TOOLS AND IMPLEMENTATION:
- Artillery for load/performance testing
- Pact for contract testing
- Lighthouse for frontend performance
- Custom metrics and alerting
- CI/CD integration with performance gates

Target: Production-ready performance with bulletproof API contracts.
", "general-purpose")
```

## 📊 Success Metrics

### **Testing Quality KPIs:**
- **Code Coverage:** >95% line and branch coverage
- **Mutation Score:** >85% (tests catch code mutations)
- **Test Execution Time:** <5 minutes for full test suite
- **Bug Detection:** >90% of bugs caught before production
- **Performance SLA:** <500ms API response time (95th percentile)

### **Automated Quality Gates:**
- All tests must pass before merge
- Coverage threshold enforcement
- Performance regression detection
- Security vulnerability scanning
- Visual regression approval required

---

*This advanced testing framework ensures bulletproof code quality with comprehensive coverage of functional requirements, edge cases, security vulnerabilities, and performance characteristics.*