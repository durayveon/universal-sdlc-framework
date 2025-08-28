# 📖 Phase 3: Code Documentation Excellence Framework

**Version:** 2.0  
**Target Score:** 90/100  
**Focus:** Comprehensive documentation standards, automated generation, and API documentation

## 🎯 Overview

This framework ensures every codebase maintains professional-grade documentation that enhances maintainability, onboarding, and collaboration.

## 📋 Documentation Standards & Templates

### **1. Code Documentation Standards**

#### **Documentation Hierarchy:**
```
PROJECT_ROOT/
├── README.md                 # Project overview and quick start
├── ARCHITECTURE.md          # System design and components
├── API_REFERENCE.md         # Complete API documentation
├── CONTRIBUTING.md          # Development guidelines
├── CHANGELOG.md             # Version history
├── docs/
│   ├── user-guide/         # End-user documentation
│   ├── developer-guide/    # Technical documentation
│   ├── api/               # Auto-generated API docs
│   ├── examples/          # Code examples and tutorials
│   └── assets/            # Images, diagrams, videos
├── .github/
│   ├── ISSUE_TEMPLATE.md   # Issue reporting template
│   └── PULL_REQUEST_TEMPLATE.md
└── inline-docs/           # JSDoc/Sphinx generated docs
```

#### **Documentation Quality Standards:**
- **Completeness:** Every public API, function, and class documented
- **Clarity:** Written for developers 6 months from now
- **Examples:** Real-world usage examples for complex functionality
- **Maintenance:** Automated checks for documentation drift
- **Accessibility:** Clear language, proper formatting, screen-reader friendly

### **2. README Template (High-Quality)**

```markdown
# 🚀 Project Name

[![Build Status](https://github.com/user/repo/workflows/CI/badge.svg)](https://github.com/user/repo/actions)
[![Coverage Status](https://codecov.io/gh/user/repo/branch/main/graph/badge.svg)](https://codecov.io/gh/user/repo)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Brief, compelling project description in one sentence.**

## ✨ Features

- 🎯 **Primary Feature** - Clear benefit explanation
- 🔒 **Security Feature** - Security benefit
- ⚡ **Performance Feature** - Performance benefit
- 🛠️ **Developer Feature** - Developer experience benefit

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ / Python 3.9+ / Go 1.19+
- Database (PostgreSQL 14+)
- Required tools or services

### Installation

\`\`\`bash
# Clone and install
git clone https://github.com/user/repo.git
cd repo
npm install  # or pip install -r requirements.txt

# Environment setup
cp .env.example .env
# Edit .env with your configuration

# Database setup
npm run db:migrate  # or python manage.py migrate

# Start development server
npm run dev  # or python manage.py runserver
\`\`\`

### Basic Usage

\`\`\`javascript
// Simple example showing core functionality
import { CoreFeature } from './lib';

const feature = new CoreFeature({
  apiKey: 'your-api-key',
  environment: 'development'
});

const result = await feature.performAction({
  data: 'example-input'
});

console.log('Result:', result);
\`\`\`

## 📖 Documentation

- 📘 **[User Guide](docs/user-guide/)** - Complete feature documentation
- 🔧 **[Developer Guide](docs/developer-guide/)** - Architecture and development
- 📋 **[API Reference](docs/api/)** - Complete API documentation
- 💡 **[Examples](docs/examples/)** - Real-world usage examples

## 🏗️ Architecture

High-level architecture diagram or description:

\`\`\`
Frontend (React/Vue) ↔ API Gateway ↔ Business Logic ↔ Database
                           ↕
                    External Services
\`\`\`

## 🧪 Testing

\`\`\`bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test suite
npm run test:unit
npm run test:integration
npm run test:e2e
\`\`\`

## 🚀 Deployment

\`\`\`bash
# Production build
npm run build

# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:production
\`\`\`

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

1. Fork the repository
2. Create a feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 **Email:** support@project.com
- 💬 **Discord:** [Join our community](https://discord.gg/project)
- 🐛 **Issues:** [GitHub Issues](https://github.com/user/repo/issues)
- 📚 **Wiki:** [Project Wiki](https://github.com/user/repo/wiki)

## 🙏 Acknowledgments

- Contributors and maintainers
- Open source libraries used
- Inspiration sources
```

### **3. API Documentation Template**

```markdown
# 🔌 API Reference

## Authentication

All API requests require authentication using Bearer tokens:

\`\`\`http
Authorization: Bearer <your-token>
Content-Type: application/json
\`\`\`

## Base URL

\`\`\`
Production:  https://api.project.com/v1
Staging:     https://staging-api.project.com/v1
Development: http://localhost:3000/api/v1
\`\`\`

## Endpoints

### Users

#### GET /users
Get list of users with pagination.

**Parameters:**
- \`limit\` (integer, optional): Number of users to return (default: 20, max: 100)
- \`offset\` (integer, optional): Number of users to skip (default: 0)
- \`search\` (string, optional): Search query for user names/emails

**Response:**
\`\`\`json
{
  "data": [
    {
      "id": "user-123",
      "email": "user@example.com",
      "name": "John Doe",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "total": 150
  }
}
\`\`\`

**Error Responses:**
- \`400\`: Bad Request - Invalid parameters
- \`401\`: Unauthorized - Invalid or missing token
- \`403\`: Forbidden - Insufficient permissions
- \`429\`: Too Many Requests - Rate limit exceeded

#### POST /users
Create a new user.

**Request Body:**
\`\`\`json
{
  "email": "newuser@example.com",
  "name": "Jane Doe",
  "password": "secure-password-123"
}
\`\`\`

**Response (201 Created):**
\`\`\`json
{
  "data": {
    "id": "user-456",
    "email": "newuser@example.com",
    "name": "Jane Doe",
    "created_at": "2024-01-15T11:45:00Z"
  }
}
\`\`\`

## Error Handling

All errors follow RFC 7807 Problem Details format:

\`\`\`json
{
  "type": "https://api.project.com/errors/validation-error",
  "title": "Validation Error",
  "status": 400,
  "detail": "Email is required and must be valid",
  "instance": "/users",
  "errors": [
    {
      "field": "email",
      "code": "REQUIRED",
      "message": "Email is required"
    }
  ]
}
\`\`\`

## Rate Limiting

- **Authenticated requests:** 1000 requests per hour
- **Unauthenticated requests:** 100 requests per hour

Rate limit headers:
\`\`\`
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248000
\`\`\`

## SDKs and Libraries

- **JavaScript/TypeScript:** \`npm install project-api-client\`
- **Python:** \`pip install project-api-client\`
- **Go:** \`go get github.com/project/api-client-go\`
```

## 🤖 Automated Documentation Generation

### **1. JavaScript/TypeScript - JSDoc Integration**

#### **JSDoc Configuration (jsdoc.conf.json):**
```json
{
  "source": {
    "include": ["./src/", "./lib/"],
    "exclude": ["./src/**/*.test.js", "./node_modules/"]
  },
  "opts": {
    "destination": "./docs/api/",
    "recurse": true,
    "readme": "./README.md"
  },
  "plugins": [
    "plugins/markdown",
    "plugins/summarize",
    "@typescript-eslint/parser"
  ],
  "templates": {
    "cleverLinks": false,
    "monospaceLinks": false
  }
}
```

#### **JSDoc Comment Standards:**
```javascript
/**
 * Processes user authentication with advanced security features.
 * 
 * This function implements OAuth2 + JWT authentication with rate limiting,
 * brute force protection, and session management. It supports multiple
 * authentication providers and includes comprehensive audit logging.
 * 
 * @async
 * @function authenticateUser
 * @param {Object} credentials - User authentication credentials
 * @param {string} credentials.email - User email address
 * @param {string} credentials.password - User password (will be hashed)
 * @param {string} [credentials.provider='local'] - Authentication provider
 * @param {Object} options - Authentication options
 * @param {number} [options.maxAttempts=5] - Maximum login attempts
 * @param {boolean} [options.rememberMe=false] - Extend session duration
 * @returns {Promise<AuthResult>} Authentication result with token and user data
 * 
 * @throws {AuthenticationError} When credentials are invalid
 * @throws {RateLimitError} When too many attempts are made
 * @throws {AccountLockedError} When account is temporarily locked
 * 
 * @example
 * // Basic authentication
 * const result = await authenticateUser({
 *   email: 'user@example.com',
 *   password: 'securePassword123'
 * });
 * 
 * @example
 * // OAuth provider authentication
 * const result = await authenticateUser({
 *   email: 'user@example.com',
 *   provider: 'google'
 * }, {
 *   rememberMe: true
 * });
 * 
 * @since 2.1.0
 * @see {@link https://oauth.net/2/|OAuth2 Specification}
 * @see {@link validateCredentials} For credential validation logic
 */
async function authenticateUser(credentials, options = {}) {
  // Implementation...
}

/**
 * @typedef {Object} AuthResult
 * @property {boolean} success - Authentication success status
 * @property {string} [token] - JWT authentication token (if successful)
 * @property {User} [user] - User object (if successful)
 * @property {string} [error] - Error message (if failed)
 * @property {number} attemptsRemaining - Remaining login attempts
 */

/**
 * @typedef {Object} User
 * @property {string} id - Unique user identifier
 * @property {string} email - User email address
 * @property {string} name - User display name
 * @property {string[]} roles - User permission roles
 * @property {Date} createdAt - Account creation timestamp
 * @property {Date} lastLoginAt - Last login timestamp
 */
```

### **2. Python - Sphinx Integration**

#### **Sphinx Configuration (conf.py):**
```python
# Sphinx documentation configuration
import os
import sys

# Add source code to path
sys.path.insert(0, os.path.abspath('../../src'))

# Basic configuration
project = 'Project Name'
copyright = '2024, Your Organization'
author = 'Development Team'
version = '2.1.0'
release = '2.1.0'

# Extensions
extensions = [
    'sphinx.ext.autodoc',        # Auto-generate from docstrings
    'sphinx.ext.viewcode',       # Add source code links
    'sphinx.ext.napoleon',       # Google/NumPy docstring support
    'sphinx.ext.intersphinx',    # Cross-reference external docs
    'sphinx.ext.todo',           # TODO directive support
    'myst_parser',               # Markdown support
    'sphinx_rtd_theme',          # ReadTheDocs theme
    'sphinx.ext.coverage',       # Documentation coverage
    'sphinx.ext.doctest',        # Test code examples
]

# Theme configuration
html_theme = 'sphinx_rtd_theme'
html_theme_options = {
    'logo_only': False,
    'display_version': True,
    'prev_next_buttons_location': 'bottom',
    'style_external_links': False,
    'collapse_navigation': True,
    'sticky_navigation': True,
    'navigation_depth': 4,
    'includehidden': True,
    'titles_only': False
}

# AutoDoc configuration
autodoc_default_options = {
    'members': True,
    'member-order': 'bysource',
    'special-members': '__init__',
    'undoc-members': True,
    'exclude-members': '__weakref__'
}

# Napoleon configuration for Google/NumPy docstrings
napoleon_google_docstring = True
napoleon_numpy_docstring = True
napoleon_include_init_with_doc = False
napoleon_include_private_with_doc = False
napoleon_include_special_with_doc = True
napoleon_use_admonition_for_examples = False
napoleon_use_admonition_for_notes = False
napoleon_use_admonition_for_references = False
napoleon_use_ivar = False
napoleon_use_param = True
napoleon_use_rtype = True
```

#### **Python Docstring Standards:**
```python
"""
Advanced user authentication service with comprehensive security features.

This module provides enterprise-grade authentication functionality including
OAuth2 integration, JWT token management, rate limiting, and audit logging.
It supports multiple authentication providers and implements industry security
best practices.

Example:
    Basic usage of the authentication service:

    >>> auth_service = AuthenticationService(
    ...     jwt_secret='your-secret-key',
    ...     rate_limit_attempts=5
    ... )
    >>> result = auth_service.authenticate_user('user@example.com', 'password')
    >>> if result.success:
    ...     print(f"Welcome {result.user.name}!")

Attributes:
    DEFAULT_SESSION_DURATION (int): Default session duration in seconds (3600)
    SUPPORTED_PROVIDERS (list): List of supported OAuth providers
    SECURITY_HEADERS (dict): Required security headers for responses

Todo:
    * Add support for hardware security keys (FIDO2/WebAuthn)
    * Implement advanced fraud detection algorithms
    * Add GraphQL authentication middleware
"""

from typing import Dict, List, Optional, Union, Tuple
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class AuthenticationService:
    """
    Enterprise authentication service with advanced security features.
    
    This class provides comprehensive user authentication functionality including
    password-based authentication, OAuth2 integration, JWT token management,
    rate limiting, and security audit logging.
    
    Attributes:
        jwt_secret (str): Secret key for JWT token signing and verification
        rate_limit_attempts (int): Maximum authentication attempts per time window
        session_duration (timedelta): Duration for authentication sessions
        audit_logger (logging.Logger): Dedicated logger for security events
    
    Example:
        >>> service = AuthenticationService(
        ...     jwt_secret='super-secret-key-2024',
        ...     rate_limit_attempts=5,
        ...     session_duration=timedelta(hours=24)
        ... )
        >>> result = service.authenticate_user('user@example.com', 'password123')
    """
    
    def __init__(
        self,
        jwt_secret: str,
        rate_limit_attempts: int = 5,
        session_duration: timedelta = timedelta(hours=1),
        audit_logging: bool = True
    ) -> None:
        """
        Initialize the authentication service with security configuration.
        
        Args:
            jwt_secret: Secret key for JWT operations. Must be at least 32 characters
                       for production use. Consider using environment variables.
            rate_limit_attempts: Maximum number of failed authentication attempts
                               allowed per time window before account lockout.
            session_duration: How long authentication tokens remain valid.
                             Shorter durations are more secure but less convenient.
            audit_logging: Whether to enable detailed security audit logging.
                          Should always be True in production environments.
        
        Raises:
            ValueError: If jwt_secret is too short or empty
            TypeError: If parameters have incorrect types
            
        Example:
            >>> # Production configuration
            >>> service = AuthenticationService(
            ...     jwt_secret=os.getenv('JWT_SECRET'),
            ...     rate_limit_attempts=3,
            ...     session_duration=timedelta(minutes=30),
            ...     audit_logging=True
            ... )
        """
        if not jwt_secret or len(jwt_secret) < 32:
            raise ValueError("JWT secret must be at least 32 characters long")
            
        self.jwt_secret = jwt_secret
        self.rate_limit_attempts = rate_limit_attempts
        self.session_duration = session_duration
        self.audit_logging = audit_logging
        
        if audit_logging:
            self.audit_logger = logging.getLogger('auth.audit')
    
    def authenticate_user(
        self,
        email: str,
        password: str,
        provider: str = 'local',
        remember_me: bool = False,
        client_info: Optional[Dict[str, str]] = None
    ) -> 'AuthResult':
        """
        Authenticate a user with comprehensive security checks.
        
        Performs user authentication with rate limiting, brute force protection,
        password validation, and comprehensive audit logging. Supports multiple
        authentication providers and advanced security features.
        
        Args:
            email: User email address. Must be a valid email format and
                  associated with an active account.
            password: User password for local authentication, or OAuth token
                     for provider-based authentication.
            provider: Authentication provider ('local', 'google', 'github', 'azure').
                     Defaults to 'local' for password-based authentication.
            remember_me: Whether to extend session duration for convenience.
                        When True, extends session by 30 days instead of 1 hour.
            client_info: Optional client metadata for security logging including
                        IP address, user agent, and geolocation data.
        
        Returns:
            AuthResult: Authentication result containing:
                - success (bool): Whether authentication succeeded
                - token (str, optional): JWT token if successful
                - user (User, optional): User object with profile data
                - error_code (str, optional): Error identifier if failed
                - attempts_remaining (int): Remaining attempts before lockout
                - requires_2fa (bool): Whether 2FA is required for this user
        
        Raises:
            AuthenticationError: When authentication fails due to invalid credentials
            RateLimitError: When rate limit is exceeded for this user/IP
            AccountLockedError: When account is temporarily or permanently locked
            ValidationError: When input parameters are invalid
            ServiceUnavailableError: When authentication service is temporarily down
        
        Example:
            Basic authentication:
            
            >>> result = service.authenticate_user(
            ...     email='user@company.com',
            ...     password='SecurePassword123!'
            ... )
            >>> if result.success:
            ...     print(f"Welcome back, {result.user.name}!")
            ...     return redirect_with_token(result.token)
            ... else:
            ...     print(f"Login failed: {result.error_code}")
            
            OAuth authentication with extended session:
            
            >>> result = service.authenticate_user(
            ...     email='user@company.com',
            ...     password='oauth-access-token',
            ...     provider='google',
            ...     remember_me=True,
            ...     client_info={
            ...         'ip_address': '192.168.1.100',
            ...         'user_agent': 'Chrome/91.0',
            ...         'location': 'New York, NY'
            ...     }
            ... )
            
        Note:
            This method implements several security best practices:
            - Constant-time password comparison to prevent timing attacks
            - Comprehensive audit logging for compliance requirements
            - Rate limiting based on email, IP, and global limits
            - Automatic account lockout after repeated failures
            - Session management with secure token generation
            
        Security:
            - All failed attempts are logged with client information
            - Passwords are never stored in logs or returned in responses
            - JWT tokens use RSA256 signing with automatic key rotation
            - Rate limiting prevents brute force and credential stuffing attacks
            
        See Also:
            validate_credentials: For credential validation logic
            generate_jwt_token: For token generation implementation
            check_rate_limits: For rate limiting implementation
            
        .. versionadded:: 2.0.0
        .. versionchanged:: 2.1.0
            Added OAuth provider support and client_info parameter
        """
        # Implementation would go here...
        pass
```

### **3. API Documentation with OpenAPI/Swagger**

#### **OpenAPI Specification (openapi.yaml):**
```yaml
openapi: 3.0.3
info:
  title: Project API
  description: |
    Comprehensive API for project management with authentication, user management,
    and advanced features. Built with security, performance, and developer experience
    in mind.
    
    ## Authentication
    All endpoints require Bearer token authentication except where noted.
    
    ## Rate Limiting
    - Authenticated: 1000 requests/hour
    - Unauthenticated: 100 requests/hour
    
    ## Error Handling
    All errors follow RFC 7807 Problem Details format.
    
  version: '2.1.0'
  contact:
    name: API Support
    url: https://docs.project.com
    email: api-support@project.com
  license:
    name: MIT
    url: https://opensource.org/licenses/MIT
servers:
  - url: https://api.project.com/v1
    description: Production server
  - url: https://staging-api.project.com/v1
    description: Staging server
  - url: http://localhost:3000/api/v1
    description: Development server

security:
  - BearerAuth: []

paths:
  /auth/login:
    post:
      tags:
        - Authentication
      summary: Authenticate user and receive access token
      description: |
        Authenticates a user with email and password, returning a JWT access token
        and refresh token. Supports rate limiting and account lockout protection.
        
        ### Security Features
        - Bcrypt password hashing with salt rounds
        - Rate limiting (5 attempts per 15 minutes)
        - Account lockout after 10 failed attempts
        - Comprehensive audit logging
        
        ### Session Management
        - Access tokens valid for 1 hour
        - Refresh tokens valid for 30 days
        - Automatic token rotation on refresh
      operationId: authenticateUser
      security: []  # No auth required for login
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - email
                - password
              properties:
                email:
                  type: string
                  format: email
                  description: User email address
                  example: user@example.com
                password:
                  type: string
                  format: password
                  minLength: 8
                  description: User password (minimum 8 characters)
                  example: SecurePassword123!
                remember_me:
                  type: boolean
                  default: false
                  description: Extend session duration to 30 days
            examples:
              basic_login:
                summary: Basic login
                value:
                  email: user@example.com
                  password: SecurePassword123!
              extended_session:
                summary: Login with extended session
                value:
                  email: user@example.com
                  password: SecurePassword123!
                  remember_me: true
      responses:
        '200':
          description: Authentication successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  data:
                    type: object
                    properties:
                      access_token:
                        type: string
                        description: JWT access token
                        example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                      refresh_token:
                        type: string
                        description: JWT refresh token
                        example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                      token_type:
                        type: string
                        example: Bearer
                      expires_in:
                        type: integer
                        description: Access token expiration in seconds
                        example: 3600
                      user:
                        $ref: '#/components/schemas/User'
                  meta:
                    type: object
                    properties:
                      login_attempts_remaining:
                        type: integer
                        description: Remaining login attempts before lockout
                        example: 5
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '429':
          $ref: '#/components/responses/TooManyRequests'
        '500':
          $ref: '#/components/responses/InternalServerError'

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: |
        JWT Bearer token authentication. Include the token in the Authorization header:
        `Authorization: Bearer <your-token>`
        
  schemas:
    User:
      type: object
      required:
        - id
        - email
        - name
        - created_at
      properties:
        id:
          type: string
          format: uuid
          description: Unique user identifier
          example: 550e8400-e29b-41d4-a716-446655440000
        email:
          type: string
          format: email
          description: User email address (unique)
          example: user@example.com
        name:
          type: string
          minLength: 1
          maxLength: 255
          description: User display name
          example: John Doe
        avatar_url:
          type: string
          format: uri
          nullable: true
          description: URL to user's profile picture
          example: https://example.com/avatars/user-123.jpg
        roles:
          type: array
          items:
            type: string
          description: User permission roles
          example: [user, admin]
        preferences:
          type: object
          description: User preferences and settings
          example:
            theme: dark
            language: en
            notifications: true
        created_at:
          type: string
          format: date-time
          description: Account creation timestamp
          example: 2024-01-15T10:30:00Z
        updated_at:
          type: string
          format: date-time
          description: Last profile update timestamp
          example: 2024-01-15T10:30:00Z
        last_login_at:
          type: string
          format: date-time
          nullable: true
          description: Last successful login timestamp
          example: 2024-01-15T10:30:00Z
    
    Error:
      type: object
      required:
        - type
        - title
        - status
      properties:
        type:
          type: string
          format: uri
          description: URI identifying the problem type
          example: https://api.project.com/errors/validation-error
        title:
          type: string
          description: Short, human-readable summary of the problem
          example: Validation Error
        status:
          type: integer
          description: HTTP status code
          example: 400
        detail:
          type: string
          description: Human-readable explanation specific to this occurrence
          example: The email field is required and must be a valid email address
        instance:
          type: string
          format: uri
          description: URI identifying the specific occurrence of the problem
          example: /auth/login
        errors:
          type: array
          description: Detailed validation errors
          items:
            type: object
            properties:
              field:
                type: string
                description: Field name that caused the error
                example: email
              code:
                type: string
                description: Error code for programmatic handling
                example: REQUIRED
              message:
                type: string
                description: Human-readable error message
                example: Email is required
  
  responses:
    BadRequest:
      description: Bad request - invalid parameters or malformed request
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            type: https://api.project.com/errors/validation-error
            title: Validation Error
            status: 400
            detail: Request validation failed
            instance: /auth/login
            errors:
              - field: email
                code: REQUIRED
                message: Email is required
    
    Unauthorized:
      description: Unauthorized - invalid or missing authentication
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            type: https://api.project.com/errors/unauthorized
            title: Unauthorized
            status: 401
            detail: Invalid or missing authentication token
            instance: /users/profile
    
    TooManyRequests:
      description: Too many requests - rate limit exceeded
      headers:
        X-RateLimit-Limit:
          description: Request limit per hour
          schema:
            type: integer
            example: 1000
        X-RateLimit-Remaining:
          description: Requests remaining in current window
          schema:
            type: integer
            example: 0
        X-RateLimit-Reset:
          description: Time when rate limit resets (Unix timestamp)
          schema:
            type: integer
            example: 1642248000
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            type: https://api.project.com/errors/rate-limit
            title: Rate Limit Exceeded
            status: 429
            detail: Too many requests. Limit is 1000 per hour.
            instance: /auth/login
    
    InternalServerError:
      description: Internal server error
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            type: https://api.project.com/errors/internal-error
            title: Internal Server Error
            status: 500
            detail: An unexpected error occurred while processing your request
            instance: /auth/login
```

## 🔧 Implementation Tools

### **1. Documentation Generation Scripts**

#### **package.json Scripts:**
```json
{
  "scripts": {
    "docs:generate": "jsdoc -c jsdoc.conf.json",
    "docs:api": "swagger-codegen generate -i openapi.yaml -l html2 -o docs/api",
    "docs:serve": "http-server docs -p 3001",
    "docs:validate": "swagger-codegen validate -i openapi.yaml",
    "docs:coverage": "documentation-coverage src/ --threshold=90",
    "docs:build": "npm run docs:generate && npm run docs:api",
    "docs:deploy": "npm run docs:build && aws s3 sync docs/ s3://docs-bucket",
    "pre-commit": "npm run docs:validate && npm run docs:coverage"
  }
}
```

### **2. Documentation Quality Gates**

#### **Documentation Checker (.github/workflows/docs.yml):**
```yaml
name: Documentation Quality Check

on:
  pull_request:
    paths:
      - 'src/**'
      - 'docs/**'
      - 'openapi.yaml'
      - 'README.md'

jobs:
  documentation-quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Validate OpenAPI spec
        run: npm run docs:validate
      
      - name: Check documentation coverage
        run: npm run docs:coverage
      
      - name: Generate documentation
        run: npm run docs:build
      
      - name: Check for broken links
        uses: lycheeverse/lychee-action@v1
        with:
          args: --verbose --no-progress docs/**/*.md docs/**/*.html
          
      - name: Check spelling
        uses: streetsidesoftware/cspell-action@v2
        with:
          files: "docs/**/*.md"
          config: ".cspell.json"
      
      - name: Comment PR with docs preview
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            const coverage = fs.readFileSync('docs-coverage.json', 'utf8');
            const data = JSON.parse(coverage);
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `## 📖 Documentation Quality Report
              
              **Coverage:** ${data.percentage}% (Target: 90%+)
              **Status:** ${data.percentage >= 90 ? '✅ Passed' : '❌ Failed'}
              
              **Details:**
              - Documented functions: ${data.documented}/${data.total}
              - Missing documentation: ${data.missing.length} functions
              
              Preview: [View Documentation](https://docs-preview.project.com/pr-${context.issue.number})
              `
            });
```

## 📝 Claude Code Prompts for Documentation

### **Prompt 1: Generate Comprehensive Documentation**
```
Task("Generate comprehensive code documentation", "
Analyze the codebase at [PROJECT_PATH] and create professional documentation:

DOCUMENTATION REQUIREMENTS:
- Complete README with installation, usage, and examples
- API documentation with OpenAPI/Swagger specification
- Inline code documentation (JSDoc/Sphinx) for all public functions
- Architecture documentation with system design diagrams
- Contributing guidelines and development setup

QUALITY STANDARDS:
- Professional tone appropriate for enterprise development
- Comprehensive examples for all major features
- Clear installation and setup instructions
- Troubleshooting section with common issues
- Links to additional resources and references

DELIVERABLES:
1. README.md with complete project overview
2. API_REFERENCE.md with detailed endpoint documentation
3. ARCHITECTURE.md with system design and component diagrams
4. CONTRIBUTING.md with development guidelines
5. Inline code documentation for all functions/classes
6. OpenAPI specification (openapi.yaml) for REST APIs

Target audience: Senior developers and technical stakeholders
Documentation coverage target: 95%+ of public APIs documented
", "general-purpose")
```

### **Prompt 2: API Documentation Generation**
```
Task("Generate enterprise-grade API documentation", "
Create comprehensive API documentation for [PROJECT_NAME]:

API DOCUMENTATION SCOPE:
- All REST endpoints with request/response examples
- Authentication and authorization details
- Rate limiting and error handling
- SDK integration examples for major languages
- OpenAPI 3.0 specification with validation

SECURITY DOCUMENTATION:
- Authentication flow diagrams
- Permission model explanation
- Rate limiting policies
- Error codes and troubleshooting
- Security best practices for API consumers

DEVELOPER EXPERIENCE:
- Interactive API explorer with Swagger UI
- Code examples in JavaScript, Python, cURL
- Postman collection for testing
- SDK installation and usage guides
- Common use cases and workflows

OUTPUT FORMAT:
- OpenAPI 3.0 specification (openapi.yaml)
- Markdown documentation (API_REFERENCE.md)  
- Interactive Swagger UI setup
- Postman collection export

Quality target: Enterprise-grade documentation meeting Fortune 500 standards
", "general-purpose")
```

### **Prompt 3: Inline Documentation Enhancement**
```
Task("Enhance inline code documentation", "
Improve inline documentation for [SOURCE_FILES] following these standards:

DOCUMENTATION STYLE:
- JSDoc for JavaScript/TypeScript projects
- Sphinx/docstrings for Python projects
- GoDoc for Go projects
- XML documentation for C#/.NET projects

DOCUMENTATION REQUIREMENTS:
- Comprehensive function/method descriptions
- Parameter documentation with types and examples
- Return value documentation
- Exception/error documentation
- Usage examples for complex functions
- Cross-references to related functions
- Performance considerations where relevant

QUALITY STANDARDS:
- Every public function must have complete documentation
- Complex algorithms need step-by-step explanations
- Business logic should include context and reasoning
- Security-sensitive functions need special attention
- Performance-critical code needs benchmarking notes

EXAMPLES:
Include realistic usage examples for:
- Authentication functions
- Data processing functions  
- API integration functions
- Complex business logic
- Error handling patterns

Target: 100% documentation coverage for public APIs
Focus: Clarity for developers 6 months from now
", "general-purpose")
```

## 📊 Success Metrics

### **Documentation Quality KPIs:**
- **Coverage:** 95%+ of public APIs documented
- **Quality Score:** Automated documentation quality analysis >85/100
- **Completeness:** All major features have usage examples
- **Maintenance:** Documentation updated within 24 hours of code changes
- **User Satisfaction:** Developer onboarding time <2 hours with docs

### **Automated Quality Checks:**
- Link validation (no broken internal/external links)
- Spell checking and grammar validation
- Code example testing (examples actually work)
- API specification validation
- Documentation freshness (aligned with latest code)

---

*This documentation framework ensures every project maintains professional-grade documentation that enhances developer productivity, reduces onboarding time, and supports long-term maintainability.*