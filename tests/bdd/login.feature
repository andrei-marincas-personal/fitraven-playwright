Feature: Login
  As a FitRaven member
  I want to sign in with my email and password
  So that I can get back to my training plan

  Background:
    Given I am on the login page

  @smoke
  Scenario: The login form is available
    Then I see the email and password fields
    And I can continue with Google

  Scenario: Email and password are required
    When I submit the login form without filling it in
    Then the email and password fields are marked as missing
    And I stay on the login page

  Scenario: Wrong credentials show a generic error
    Given the sign-in service responds with status 401 and the error "Invalid email or password."
    When I log in with an unknown email and the password "WrongPassword123!"
    Then I see the error "Invalid email or password."
    And I stay on the login page

  Scenario Outline: Errors from the sign-in service are shown to the user
    Given the sign-in service responds with status <status> and the error "<error>"
    When I log in with an unknown email and the password "Whatever123!"
    Then I see the error "<error>"

    Examples:
      | status | error                                       |
      | 429    | Too many attempts. Try again in 15 minutes. |
      | 403    | This account is suspended.                  |
