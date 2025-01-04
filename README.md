
# Prime Reports (Server)

## Overview

This project powers the report generation application [prime-client](https://github.com/anujgawde/prime-client) by handling API endpoints, real-time data transmission, and database operations. Built with NestJS and MongoDB, it is designed to support efficient and real-time interactions between users and the system.

## Table of Contents

-   Features
        
    -   Document Management API
        
    -   Organization Management API
        
    -   User Profile Management
        
-   Technology Stack
    
-   Architecture Overview
    
-   Getting Started
    
    -   Prerequisites
        
    -   Installation
        
    -   Running the Application
        
-   API Documentation
    
-   WebSocket Events
    
-   Future Enhancements

## Features
        
### Document Management API

-   **Templates API**:
    
    -   CRUD operations for managing report templates.
        
-   **Reports API**:
    
    -   CRUD operations for generating and managing reports based on templates.
        

### Organization Management API

-   **Organization Creation**:
    
    -   Endpoints for creating and managing organizations.
        
-   **Employee Management**:
    
    -   APIs to add, update, and remove employees.
        
    -   Role assignment and retrieval.
        

### Real-Time Communication

-   **Socket.IO Integration**:
    
    -   Real-time updates for document changes.
        
### User Profile Management

-   **Profile API**:
    
    -   Endpoints to retrieve and update user profile information.

## Technology Stack

-   **Framework**: NestJS
    
-   **Database**: MongoDB
    
-   **Real-Time Communication**: Socket.IO
    
-   **Deployment**: AWS Ec2

## Architecture Overview

-   **Modular Structure**:
    
    -   Separates features into dedicated modules (e.g., `UsersModule`, `TemplatesModule`, `ReportsModule`, `OrganizationsModule`).
        
-   **Controller-Service-Repository Pattern**:
    
    -   Controllers handle HTTP requests.
        
    -   Services contain business logic.
        
    -   Providers communicates with the Database.
        
-   **WebSocket Gateway**:
    
    -   Handles real-time communication using Socket.IO.

## Getting Started

### Prerequisites

-   Node.js
    
-   MongoDB Account (To provide Database URL)

### Installation

1.  Clone the repository:
    
    ```
    git clone https://github.com/anujgawde/prime-server.git
    ```
    
2.  Navigate to the project directory:
    
    ```
    cd prime-server
    ```
    
3.  Install dependencies:
    
    ```
    npm install
    ```
    

### Running the Application

1.  Configure environment variables in a `.env` file:
    
    ```
	DATABASE_URL=your-mongodb-connection-string
    ```
    
2.  Start the application:
    
    ```
    npm run start:dev
    ```
    
3.  The backend will be available at `http://localhost:8080`
    

## API Documentation

-   **Base URL**: `http://localhost:3000/api`
    
-   **Endpoints**:
    
    -   `/users`: User endpoints.
        
    -   `/templates`: Manage templates.
    
	-   `/reports`: Manage reports.
        
    -   `/organizations`: Organization and employee management.


## WebSocket Events


-   **Template Events**:
    -   `getTemplate`: Fetches a template and loads the content.
        
    -   `sendChanges`: Updates content in a template.
        
    -   `saveTemplate`: Saves a template periodically.
   
    -   `updateTemplateDetails`: Updates details related to a template.

-   **Report Events**:
    -   `getReport`: Fetches a report and loads the content.
        
    -   `sendChanges`: Updates content in a report.
        
    -   `saveReport`: Saves a report periodically.
   
    -   `updateReportDetails`: Updates details related to a report.
        
-   **Connection Details**:
    
    -   Server listens on `http://localhost:8080` (or configured port).
        
## Future Enhancements

-   Add WebSocket support for real-time collaboration in documents.
    
-   Implement caching for frequently accessed endpoints.
    
-   Enhance role-based access control.

## Stay in touch

- Author - [Anuj Gawde](https://x.com/axgdevv)
