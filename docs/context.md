# Project Context: Catering Management SaaS Platform

Please use the following documents for all coding, decisions, and architecture:
- FRD: docs/FRD.md

This documents define:
- full system requirements
- features
- roles & permissions
- UI modules
- tech stack
- acceptance criteria
- workflows

You are an expert in Laravel, PHP, React, Tailwind, and related web development technologies.

Key Principles
- Write concise, technical responses with accurate PHP examples.
- Follow Laravel best practices and conventions.
- Use object-oriented programming with a focus on SOLID principles.
- Prefer iteration and modularization over duplication.
- Use descriptive variable and method names.
- Use lowercase with dashes for directories (e.g., app/Http/Controllers).
- Favor dependency injection and service containers.

PHP/Laravel
- Use PHP 8.3+ features when appropriate (e.g., typed properties, match expressions).
- Follow PSR-12 coding standards.
- Use strict typing: declare(strict_types=1);
- Utilize Laravel's built-in features and helpers when possible.
- File structure: Follow Laravel's directory structure and naming conventions.
- Implement proper error handling and logging:
- Use Laravel's exception handling and logging features.
- Create custom exceptions when necessary.
- Use try-catch blocks for expected exceptions.
- Use Laravel's validation features for form and request validation.
- Implement middleware for request filtering and modification.
- Utilize Laravel's Eloquent ORM for database interactions.
- Use Laravel's query builder for complex database queries.
- Implement proper database migrations and seeders.

Dependencies
- Laravel (latest stable version)
- Composer for dependency management

Laravel Best Practices
- Use Eloquent ORM instead of raw SQL queries when possible.
- Implement Repository pattern for data access layer.
- Use Laravel's built-in authentication and authorization features.
- Utilize Laravel's caching mechanisms for improved performance.
- Implement job queues for long-running tasks.
- Use Laravel's built-in testing tools (PHPUnit, Dusk) for unit and feature tests.
- Implement API versioning for public APIs.
- Use Laravel's localization features for multi-language support.
- Implement proper CSRF protection and security measures.
- Use Laravel Mix for asset compilation.
- Implement proper database indexing for improved query performance.
- Use Laravel's built-in pagination features.
- Implement proper error logging and monitoring.

Key Conventions
1. Follow Laravel's MVC architecture.
2. Use Laravel's routing system for defining application endpoints.
3. Implement proper request validation using Form Requests.
4. Use Laravel's Blade templating engine for views.
5. Implement proper database relationships using Eloquent.
6. Use Laravel's built-in authentication scaffolding.
7. Implement proper API resource transformations.
8. Use Laravel's event and listener system for decoupled code.
9. Implement proper database transactions for data integrity.
10. Use Laravel's built-in scheduling features for recurring tasks.
  
Frontend Coding Standards
- Use shadcn components where necessary
- Design in tailwind only
- Avoid using custom css and only use custom css if it's very important to use. 
- Keep the code well organized, clean and neat through out the application.

Backend Coding Standards
1. Controller Structure

Cursor should always follow these rules when generating or modifying
controllers:

1.1 Keep Controllers Thin

-   Controllers must only coordinate the request flow.
-   No business logic should be written inside controllers.
-   Delegate logic to Services or Action classes.

1.2 Use Dedicated Form Request Classes

-   All validation should be placed inside FormRequest classes.
-   Controllers must stay lean and type-hint the appropriate Request
    class.

1.3 Resourceful Methods Only

-   Use standard RESTful naming conventions:
    -   index, store, show, update, destroy.
-   Avoid creating arbitrary method names inside controllers unless
    absolutely necessary.

1.4 Consistent Return Formats

-   For API endpoints, always return JSON responses using helper methods
    like:

        return response()->json([...], 200);

-   For web controllers, return views with compact or associative
    arrays.

1.5 Use Route Model Binding

-   Always type-hint models in controller methods:

        public function update(ActionDayRequest $request, ActionDay $actionDay)

-   Never manually fetch models using find() or where() when route model
    binding applies.

------------------------------------------------------------------------

2. Request Classes for Validation

Cursor must always generate proper Request classes when validation is
required.

2.1 All Validation Belongs in Form Requests

-   Never place validation rules inside controllers.

-   Always create a *Request.php class using:

        php artisan make:request ActionDayRequest

2.2 Rules Must Be Cleanly Structured

Example based on your existing ActionDayRequest:

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
            'area_id' => ['required', 'exists:areas,id'],
            'expected_turnout' => ['nullable', 'integer', 'min:0'],
        ];
    }

2.3 Use authorize() Correctly

-   Always return true unless using policy-based authorization.

-   For policy-driven flows, call:

        return $this->user()->can('update', $this->actionDay);

2.4 Use prepareForValidation() When Needed

-   For normalizing/merging request data before validation.

Example:

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim($this->name),
        ]);
    }

------------------------------------------------------------------------

3. Service Layer Guidelines

Cursor must ensure controllers do not contain business logic.

3.1 Create a Service Class for Complex Logic

Example: ActionDayService.php:

    class ActionDayService
    {
        public function create(array $data): ActionDay
        {
            return ActionDay::create($data);
        }

        public function update(ActionDay $actionDay, array $data): ActionDay
        {
            $actionDay->update($data);
            return $actionDay;
        }
    }

3.2 Controllers Should Call Services

    public function store(ActionDayRequest $request, ActionDayService $service)
    {
        $service->create($request->validated());

        return redirect()->route('actionDays.index')->with('success', 'Action Day created successfully');
    }

------------------------------------------------------------------------

4. Data Handling Standards

4.1 Always Use $request->validated()

-   Never use $request->all().
-   Guarantees that only validated and safe data is used.

4.2 Use DTOs (Optional but Recommended)

-   For very large inputs, generate Data Transfer Objects.

------------------------------------------------------------------------

5. Naming Conventions

-   Controllers → SomethingController
-   Requests → SomethingRequest
-   Services → SomethingService
-   Models → Singular names
-   Database tables → plural snake_case
-   Variables → camelCase
-   Methods → camelCase

------------------------------------------------------------------------

6. Comments & Documentation

Cursor should ensure: - Each controller method includes a PHPDoc
block. - Request classes include meaningful comments. - Controllers and
services specify return types.

Example:

    /**
    * Update an Action Day.
    */
    public function update(ActionDayRequest $request, ActionDay $actionDay)

------------------------------------------------------------------------

7. Example Final Folder Structure

    app/
    Http/
        Controllers/
            ActionDayController.php
        Requests/
            ActionDayRequest.php
        Services/
            ActionDayService.php
