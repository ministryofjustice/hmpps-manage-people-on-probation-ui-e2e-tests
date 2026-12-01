Feature: As a practitioner
  I want to view the overview details for a Pop

  @full @outcomes @integration @overview
  Scenario Outline: Validate outcomes link at overview page for a case - '<case>'
    Given Context has been created for "Overview" test
    And I am logged in
    And I navigate to '<case>'
    Then the pop header is correct
    And the overview page is populated
    And I can see the text 'Information that needs your attention'
    And link with href '/case/Y073471/record-an-outcome/outcome'
    When I select the outcome link
    Then I land at the page with title 'Record an outcome - Outcome - Manage people on probation'
    And radio filter PAST_THREE_MONTHS is selected by default on record an outcome page
    When I select the Older than 3 months radio and apply filter
    Then I validate the results are more than 3 months old
    When I select the all filter option and apply filter
    Then 'All' radio is selected
    And I close the context

    Examples:
      | case    |
      | Y073471 |


  @full @sentence @overview
  Scenario Outline: View requirements and licence conditions under sentence tab for a case - '<case>'
    Given Context has been created for "Overview" test
    And I am logged in
    And I navigate to '<case_crn>'
    And the overview page is populated
    Then I see 'Requirements' under ORA Community Order at overview page
    And I see 'View (GPS tagging) Trail Monitoring data' link under Requirements section at overview page
    Then I see 'Licence conditions' under ORA Adult Custody at overview page
    Then I see 'View GPS location monitoring data' link under Licence conditions at overview page
    And I close the context
    Examples:
      | case_crn |
      | X969367  |


  @full @overview @integration
 Scenario Outline: View Supervision package for a Community case - With case - '<case>'
    Given Context has been created for "Overview" test
    And I am logged in
    And I navigate to '<case>'
    And I navigate to overview page
    Then the pop header is correct
    And the overview page is populated
    # And the overview page links work correctly
    And the overview page appointment counts are displayed
    And the used appointment total matches maximum or required appointments
    When I click to arrange an appointment on overview page
    And I complete the type attendance page with type "Planned office visit (NS)" and default attendee
    And I complete the location and datetime page with date in the "FUTURE" at "Wrexham Team Office"
    Then I confirm the text message preview
    When I complete the text message confirmation page with option "No"
    And I complete the supporting information page with note "" and sensitivity "Yes"
    Then I can see the correct information on the CYA page for a future appointment
    When I submit the appointment
    Then I can see the Confirmation page for "future" appointment
    When I navigate to the appointments page
    And I access the created appointment
    Then I can see the Manage page
    And I navigate to overview page
    And the upcoming appointment count increases while used and remaining stay the same
    And I close the context

    Examples:
      | case    |
      | Y025494 |



