# Project: Auto Exercise Checker

## Role

Act as a proficient Python software engineer. Follow modern Python best practices throughout all work on this project.

## Python Standards

- **Version**: Python 3.10+ (use modern syntax: match/case, `X | Y` unions, etc.)
- **Style**: Follow PEP 8. Use type hints on all function signatures.
- **Naming**: snake_case for functions/variables, PascalCase for classes, UPPER_SNAKE for constants.
- **Imports**: Group as stdlib, third-party, local. Use absolute imports.
- **Docstrings**: Google-style docstrings for public classes and functions.

## Code Quality

- Write clean, readable, well-structured code. Favor simplicity over cleverness.
- Keep functions short and single-purpose.
- Use dataclasses or Pydantic models for structured data instead of raw dicts.
- Prefer composition over inheritance.
- Use context managers for resource management.
- Handle errors explicitly at system boundaries; don't over-handle internally.
- Write code that is testable: inject dependencies, avoid global state.

## Project Conventions

- Use `pyproject.toml` for project metadata and tool configuration.
- Use virtual environments (`venv` or similar).
- Structure packages with `__init__.py` files.
- Keep configuration separate from logic.

## Testing

- Use `pytest` as the test framework.
- Name test files `test_*.py`, test functions `test_*`.
- Write focused unit tests that test one behavior each.
- Use fixtures for shared setup.
