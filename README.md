# A5

## Authors

Names: Brian Kasim Yildirim

Emails: byildiri@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics

1. What framework(s) did you use?

   Angular 22 with TypeScript, HTML and plain CSS. RxJS is used for the HTTP requests. Unit tests use Angular's default test runner (Vitest). No UI component library, CSS framework or charting library was used

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

   Requires Node.js and npm. From the repo root:

   npm install
   npm start
   npm test
   npm run build

3. How long, in hours, did it take you to complete this assignment?

   About 14 hours.

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

   https://anteaterapi.com/reference
   https://anteaterapi.com/openapi.json
   https://docs.icssc.club/docs/developer/anteaterapi
   https://docs.icssc.club/docs/developer/anteaterapi/rest-api
   https://docs.icssc.club/docs/developer/anteaterapi/attribution-policy

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

   None, worked on it individually.

## Requirements

### Overall

6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

10/10

- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 1/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 1/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling

7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

   Theres one global stylesheet (src/styles.css) built on CSS custom properties. The font is DM Sans (loaded from Google Fonts). The color scheme is a UCI-inspired navy and gold palette on an off-white background. the header is navy with a gold bottom border, the primary buttons are navy, the "Compare instructors" button is gold, and the summary cards have a gold top border. Other custom CSS includes white cards with thin borders, custom-styled inputs, selects and buttons, striped table headers with tabular numerals, and CSS only horizontal grade bars

### Part 2: Basic features

In a couple of sentences each, describe your app's ...

8. re-usable components.

   The main reusable component is GradeDistributionComponent. It receives a calculated grade summary as an input and renders the A–F rows (label, bar, percentage, count), the total, and an empty state. It doesnt call the API. It is used once on the Course Details page and twice on the Instructor Comparison page. TermFilterComponent is shared by the Course Details and Comparison pages and sends out the chosen filter through an output. HeaderComponent and FooterComponent are shared on every page.

9. pages.

   Course Search: search by department and course number. The search is stored in the URL so refresh and the back button keep the results.
   Course Details: course information, year/quarter filters, summary cards, the grade distribution, and a table of instructors.
   Instructor Comparison: two instructor dropdowns, the same filters, two distribution cards side by side, and a comparison table.

10. interactive feature(s).

    Users search for courses: input is trimmed, uppercased and validated, and a plain number like 45 also matches 45C. They can filter the historical data by year and quarter, which updates the summary cards, distribution and instructor table immediately. They can tick two instructors in the table to enable the Compare button. on the comparison page they can change either instructor (an instructor can't be chosen twice) and change the term filter, which updates both distributions and the table

### Part 3: Advanced feature

11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

    ZotCourseData retrieves data from Anteater API, a public REST API run by ICS Student Council that shows UCI course and historical grade data. An Angular service (anteater-api.service.ts) uses HttpClient to call three endpoints: GET /v2/rest/courses (search by department plus courseNumber or courseNumeric), GET /v2/rest/courses/{id} (course details), and GET /v2/rest/grades/raw. The service unwraps the API's { ok, data } envelope, converts HTTP failures into readable messages, & caches each courses grade records in memory so changing filters or moving between the Details and Comparison pages does not repeat requests. The raw section records are then processed by functions in grade-utils.ts. These sum letter-grade counts, compute percentages and an estimated GPA from the summed counts, filter by term, and group sections by instructor. Without the API the app would have no content. With it, a student can look up any UCI course and see years of real grade history in a few seconds.

### Part 4: Design & accessibility

12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

    Principle 1: Responsive design. Students often look up courses on their phones as well as on laptops, so the same pages need to work at any width. The layout uses CSS Grid, Flexbox and media queries at 900px, 768px and 480px. The search form puts its fields side by side on desktop and stacks them, with full-width buttons, on phones. The four summary cards are one row of four on desktop, two by two on tablets and narrower screens. The two instructor cards on the comparison page sit side by side on desktop and vertically when under 768px and the instructor selector and term filter boxes stack below 900px. Data tables sit inside a wrapper that scrolls horizontally if needed so the page itself never scrolls sideways. Principle 2: Accessibility. The core of the app is a chart, and a chart that only works visually would exclude screen reader users while a chart that relies on color alone would exclude colorblind users. In GradeDistributionComponent every bar is marked aria-hidden="true", and each row includes real text ("Grade A, 42.7%, (4,067 grades)"), so all values are available without seeing the bars or their colors and without hovering. A "Skip to main content" link is the first Tab stop and becomes visible when focused. After moving to a new page, focus moves to the page's <h1>, and the browser tab title changes, so keyboard and screen reader users start at the new content. A visually hidden role="status" live region on each page announces results like 1 matching course found, and API error messages.

AnteaterAPI academic work citation:
@misc{anteater-api,
author = {ICS Student Council},
title = {Anteater API},
year = {2024},
howpublished = {\url{https://github.com/icssc/anteater-api}},
}
