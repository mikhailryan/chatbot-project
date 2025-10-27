module.exports = [
  { 
    name: 'greetings',
    context: 'greeting',
    questions: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
    responses: ["Hello there! How can I help you today?", "Hey! What can I do for you?", "Hi! Need any assistance?"]
  },
  { 
    name: 'school_schedule',
    context: 'schedule',
    questions: ["school hours", "what time does school start", "when does school end", "school timings", "daily schedule"],
    responses: ["Classes start at 8 AM and end by 3 PM.", "Our regular school hours are from 8 in the morning to 3 in the afternoon."]
  },
  { 
    name: 'enrollment_info',
    context: 'enrollment',
    questions: ["how to enroll", "enrollment process", "registration", "sign up", "when can i enroll", "how do i apply for admission"],
    responses: ["Enrollment begins on June 1st every year.", "You can enroll by filling out the online registration form starting June 1."]
  },
  { 
    name: 'exam_schedule',
    context: 'exams',
    questions: ["exam schedule", "when are exams", "test dates", "examination timetable", "finals week"],
    responses: ["Exams are held at the end of each term.", "You can find the full exam schedule posted on the academic portal or main notice board."]
  },
  { 
    name: 'location',
    context: 'info',
    questions: ["where is the school located", "school address", "location", "how do i get to school"],
    responses: ["The school is located on Main Street, just across the city park.", "You can find us near the downtown area beside the public library."]
  },
  { 
    name: 'tuition_fees',
    context: 'finance',
    questions: ["how much is the tuition", "tuition fees", "payment options", "how to pay for school"],
    responses: [
      "Tuition fees start at ₱25,000 per semester for high school and ₱35,000 for college programs.",
      "Payments can be made in three installments through the cashier or online payment portal."
    ]
  }
];

