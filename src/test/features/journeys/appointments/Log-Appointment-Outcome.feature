Feature: Log appointment outcome
  As a user
  I want to log Outcomes for any Past Appointments
  So that I can manage my appointment notes

  @pastappointment @logoutcome @full
  Scenario Outline: Validate appointment outcome journeys - <appointmentType> for <case_crn> - <outcomeType>
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    When I complete the type attendance page with type "<appointmentType>" and default attendee
    And I complete the location and datetime page with date in the "PAST" at "<location>"
    Then I am on the what was the outcome of this appointment? page
    And I can see the following outcome options:
      | outcome                     |
      | Attended - complied         |
      | Attended - failed to comply |
      | Acceptable absence          |
      | Unacceptable absence        |
      | Failed to attend            |

    When I select the option "<outcomeType>" and continue
    And I complete the acceptable absence reason page if applicable "<outcomeType>"
    Then I am navigated to the "<enforcementPage>" page
    When I select the enforcement action "<enforcementAction>" and continue
    Then I am navigated to the "<breachOrRecallPage>" page and I select the radio option "<whoWillSend>"
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    Then I can see the contact on nDelius with "<nDeliusOutcomeType>"
    Examples:
      | appointmentType               | location            | outcomeType                 | enforcementPage      | enforcementAction | breachOrRecallPage | whoWillSend              | nDeliusOutcomeType          |
      | Planned office visit (NS)     | Wrexham Team Office | Attended - complied         |                      |                   |                    |                          | Attended - Complied         |
      # | Planned telephone contact (NS) | Wrexham Team Office | Acceptable absence          |                      |                   |                    |                          | Acceptable Absence - Court/Legal |
      | Planned video contact (NS)    | Wrexham Team Office | Attended - failed to comply | failure to comply    | Initiate a recall | Initiate a recall  | I’ll initiate the recall | Attended - Failed to Comply |
      | Planned doorstep contact (NS) | Wrexham Team Office | Unacceptable absence        | unacceptable absence | Send a letter     | Send a letter      | Case administrator       | Unacceptable Absence        |
      | Home visit to case (NS)       | Wrexham Team Office | Attended - failed to comply | failure to comply    | No further action |                    |                          | Attended - Failed to Comply |


  @pastappointment @logoutcome @full
  Scenario Outline: Validate appointment outcome journeys - <appointmentType> for <case_crn> - <outcomeType>
    Given Context has been created for "appointments" test
    And A new dual offender has been created in Ndelius
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    When I complete the sentence page with sentence "<sentenceType>"
    When I complete the type attendance page with type "<appointmentType>" and default attendee
    And I complete the location and datetime page with date in the "PAST" at "<location>"
    Then I am on the what was the outcome of this appointment? page
    And I can see the following outcome options:
      | outcome                     |
      | Attended - complied         |
      | Attended - failed to comply |
      | Acceptable absence          |
      | Unacceptable absence        |
      | Failed to attend            |

    When I select the option "<outcomeType>" and continue
    And I complete the acceptable absence reason page if applicable "<outcomeType>"
    Then I am navigated to the "<enforcementPage>" page
    When I select the enforcement action "<enforcementAction>" and continue
    Then I am navigated to the "<breachOrRecallPage>" page and I select the radio option "<whoWillSend>"
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    Then I can see the contact on nDelius with "<nDeliusOutcomeType>"
    Examples:
      | sentenceType                      | appointmentType                          | location            | outcomeType                      | enforcementPage      | enforcementAction | breachOrRecallPage | whoWillSend        | nDeliusOutcomeType             |
      | SA2020 Community Order (6 Months) | Planned contact - other than office (NS) | Wrexham Team Office | Unacceptable absence             | unacceptable absence | Initiate a breach | Initiate a breach  | Case administrator |                                |
      | SA2020 Community Order (6 Months) | Initial appointment - in office (NS)     | Wrexham Team Office | Failed to attend                 | absence              | Send a letter     | Send a letter      | Case administrator |                                |
      | SA2020 Community Order (6 Months) | 3 way meeting (NS)                       | Wrexham Team Office | Attended - sent home (behaviour) | failure to comply    | Send a letter     | Send a letter      | Case administrator |                                |


  @pastappointment @logoutcome @full
  Scenario Outline: Log outcome from the home page
    Given Context has been created for "appointments" test
    And I am logged in
    And I navigate to the log more outcomes page
    When I click on the manage link to record an outcome for the appointment
    When I select the option "<outcomeType>" and continue
    And I complete the acceptable absence reason page if applicable "<outcomeType>"
    Then I am navigated to the "<enforcementPage>" page
    When I select the enforcement action "<enforcementAction>" and continue
    Then I am navigated to the "<breachOrRecallPage>" page and I select the radio option "<whoWillSend>"
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page with content "Appointment outcome updated"
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    Then I can see the contact on nDelius with "<nDeliusOutcomeType>"
    Examples:
      | outcomeType         | enforcementPage | enforcementAction | breachOrRecallPage | whoWillSend | nDeliusOutcomeType |
      | Attended - complied |                 |                   |                    |             |                    |
      | Acceptable absence  |                 |                   |                    |             |                    |

  @pastappointment @logoutcome @full
  Scenario Outline: Log outcome from appointment which has just been logged
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    And I complete the type attendance page with type "Planned office visit (NS)" and default attendee
    And I complete the location and datetime page with date "TODAY" and location "Wrexham Team Office"
    Then I confirm the text message preview
    When I complete the text message confirmation page with option "No"
    And I complete the supporting information page with note "" and sensitivity "Yes"
    Then I can see the correct information on the CYA page for a future appointment
    When I submit the appointment
    When I navigate to the appointments page
    And I wait until the appointment is in the past
    And I click on log an outcome for the appointment
    When I select the option "Attended - complied" and continue
    And I complete the acceptable absence reason page if applicable "Attended - complied"
    Then I am navigated to the "<enforcementPage>" page
    When I select the enforcement action "<enforcementAction>" and continue
    Then I am navigated to the "<breachOrRecallPage>" page and I select the radio option "<whoWillSend>"
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page with content "Appointment outcome updated"
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    Then I can see the contact on nDelius with "<nDeliusOutcomeType>"
    Examples:
      | outcomeType         | enforcementPage | enforcementAction | breachOrRecallPage | whoWillSend | nDeliusOutcomeType  |
      | Attended - complied |                 |                   |                    |             | Attended - complied |

  @logoutcome @futureappointment @ndelius @full
  Scenario Outline: Create contact in nDelius and record outcome in mpop
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    When I create a contact in nDelius with type "<contactType>" with immediate expiry
    And I am logged in
    When I navigate to the appointments page
    And I wait until the appointment is in the past
    And I click on log an outcome for the appointment
    When I select the option "Attended - complied" and continue
    And I complete the acceptable absence reason page if applicable "Attended - complied"
    Then I am navigated to the "<enforcementPage>" page
    When I select the enforcement action "<enforcementAction>" and continue
    Then I am navigated to the "<breachOrRecallPage>" page and I select the radio option "<whoWillSend>"
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page with content "Appointment outcome updated"
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    And I can see the contact on nDelius with "<nDeliusOutcomeType>"
    Examples:
      | contactType               | breachOrRecallPage | enforcementAction | enforcementPage | whoWillSend | nDeliusOutcomeType  |
      | Planned office visit (NS) |                    |                   |                 |             | Attended - complied |


  @logoutcome @futureappointment @full
  Scenario: Create future contact in mpop and record outcome
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    And I complete the type attendance page with type "Planned office visit (NS)" and default attendee
    And I complete the location and datetime page with date in the "FUTURE" at "Wrexham Team Office"
    When I complete the text message confirmation page with option "No"
    And I complete the supporting information page with note "" and sensitivity "Yes"
    Then I can see the correct information on the CYA page for a future appointment
    When I submit the appointment
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    And I click on log an outcome for the appointment
    When I select the option "Acceptable absence" and continue
    And I select the option "Court / legal" and continue
    And I complete the add a note page without sensitivity
    And I complete the next appointment page
    And I confirm the appointment outcome
    Then I am on the confirmation page with heading "Appointment outcome updated"
    When I navigate to the appointments page
    Then The appointment does not exist
    And I can see the contact on nDelius with "Acceptable Absence - Court/Legal"

  @pastappointment @logoutcome @full
  Scenario Outline: Add note on manage after acceptable absence outcome - <acceptableAbsenceReason>
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    And I complete the type attendance page with type "Planned office visit (NS)" and default attendee
    And I complete the location and datetime page with date in the "PAST" at "Wrexham Team Office"
    Then I am on the what was the outcome of this appointment? page
    When I select the option "Acceptable absence" and continue
    And I select the option "<acceptableAbsenceReason>" and continue
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    And I note the current number of notes
    When I navigate to the add a note page
    And I complete the add note page with note "post-outcome note" and sensitivity "No"
    Then I can see the new note on the appointment

    Examples:
      | acceptableAbsenceReason         |
      | Court / legal                   |
      | Family / childcare              |
      | Professional judgement decision |

  @pastappointment @logoutcome
  Scenario Outline: Add note on manage after acceptable absence outcome - <acceptableAbsenceReason>
    Given Context has been created for "appointments" test
    And A new offender has been created or existing made available
    And I am logged in
    When I navigate to the appointments page
    And I click to arrange an appointment
    And I complete the type attendance page with type "Planned office visit (NS)" and default attendee
    And I complete the location and datetime page with date in the "PAST" at "Wrexham Team Office"
    Then I am on the what was the outcome of this appointment? page
    When I select the option "Acceptable absence" and continue
    And I select the option "<acceptableAbsenceReason>" and continue
    Then I complete the add a note page
    And I complete the next appointment page
    Then I am on the check your answers page
    And I confirm the appointment outcome
    Then I am on the confirmation page
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    And I note the current number of notes
    When I navigate to the add a note page
    And I complete the add note page with note "post-outcome note" and sensitivity "No"
    Then I can see the new note on the appointment

    Examples:
      | acceptableAbsenceReason   |
      | Employment                |
      | Holiday                   |
      | Medical                   |
      | Religious                 |
      | RIC (remanded in custody) |