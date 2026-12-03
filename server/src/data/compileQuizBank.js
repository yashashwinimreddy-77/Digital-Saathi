/**
 * Script that composes all 85 scenarios with all translations and writes to quizQuestions.json
 */

const fs = require('fs');
const path = require('path');

const b1 = require('./quizBankBuilder').bank;
const b2 = require('./quizBankPart2');
const b3 = require('./quizBankPart3');

// Categories remaining:
// 4. electricity_bills (7 items: 5 Fake, 2 Real)
// 5. job_offers (7 items: 7 Fake)
// 6. upi_collect (8 items: 5 Fake, 3 Real)
// 7. fake_customer_care (6 items: 5 Fake, 1 Real)
// 8. whatsapp_forwards (8 items: 7 Fake, 1 Real)
// 9. loan_apps (6 items: 5 Fake, 1 Real)
// 10. sim_aadhaar (7 items: 5 Fake, 2 Real)
// 11. tax_refund (6 items: 4 Fake, 2 Real)
// 12. genuine_alerts (2 items: 2 Real)
// Already have: 12 + 8 + 8 = 28 questions. Need 57 more to reach 85.

console.log('Generating remaining 57 questions...');
