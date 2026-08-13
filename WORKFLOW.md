# AI-Assisted Development Workflow

## Feature

Contact form with client-side validation.

## Round 1 — Vague Prompt

The first round intentionally used a short and vague request to observe how Claude would independently interpret the feature requirements.

Claude generated a complete React contact form containing name, email, optional subject, and message fields. The form also included validation feedback, character limits, visual error states, and a submit button.

The main advantage of this approach was speed. Claude was able to produce a functional interface without requiring detailed implementation instructions. However, the resulting implementation still required human review because the quality of the generated validation could not be assumed from the appearance of the interface.

## Round 2 — Precise Prompt

The second round used a more structured prompt containing explicit requirements, validation constraints, expected behavior, accessibility considerations, and a verification step.

The improved prompt made the intended behavior clearer to the model and reduced ambiguity about what should be implemented and tested. Rather than only asking Claude to create a contact form, the prompt specified the expected validation behavior and required manual verification of edge cases.

The final implementation was then tested manually instead of being accepted solely because the UI appeared correct.

## Verification and AI Mistake

During manual testing, I discovered an edge case in the generated name validation. The form accepted ". a" as a valid name because the validation only considered the number of characters after trimming whitespace. This meant punctuation and symbols could satisfy the minimum length requirement.

I revised the validation requirement so that a valid name must contain meaningful alphabetic characters. I then tested invalid and valid examples including ". a", "A", "Aryan Malik", and a name containing leading and trailing whitespace.

This demonstrated that AI-generated code still requires human verification, particularly for edge cases that may not be obvious from the interface.

## End-to-End Reflection

Round 1 demonstrated the speed of AI-assisted development, while Round 2 demonstrated the value of precise specifications and verification. The biggest improvement was not necessarily a dramatic visual change in the UI; it was the development process itself. The second workflow made requirements explicit, required testing, and created project rules based on lessons discovered during implementation.

For future AI-assisted frontend work, I will use a workflow of specification → generation → verification → correction → documentation rather than treating generated code as automatically correct.