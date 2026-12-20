import { Component } from '@angular/core';

type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

interface SharedScheduleRow {
  readonly kind: 'shared';
  readonly id: string;
  readonly period: string;
  readonly title: string;
}

interface DailyScheduleRow {
  readonly kind: 'daily';
  readonly id: string;
  readonly period: string;
  readonly lessons: Record<Weekday, string>;
}

type ScheduleRow = SharedScheduleRow | DailyScheduleRow;

@Component({
  standalone: true,
  selector: 'app-timetable',
  styleUrl: './timetable.component.css',
  templateUrl: './timetable.component.html',
})
export class TimetableComponent {
  protected readonly weekdays: readonly Weekday[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ];

  protected readonly schedule: readonly ScheduleRow[] = [
    {
      kind: 'shared',
      id: 'assembly',
      period: '08:00 AM - 08:30 AM',
      title: 'Assembly and announcements',
    },
    {
      kind: 'daily',
      id: 'period-one',
      period: '08:30 AM - 10:00 AM',
      lessons: {
        Monday: 'Mathematics',
        Tuesday: 'Physics',
        Wednesday: 'Chemistry',
        Thursday: 'Biology',
        Friday: 'Computer science',
      },
    },
    {
      kind: 'daily',
      id: 'period-two',
      period: '10:00 AM - 11:30 AM',
      lessons: {
        Monday: 'English literature',
        Tuesday: 'Mathematics',
        Wednesday: 'Economics',
        Thursday: 'Physics',
        Friday: 'Civic education',
      },
    },
    {
      kind: 'shared',
      id: 'lunch',
      period: '11:30 AM - 12:15 PM',
      title: 'Lunch and recreation',
    },
    {
      kind: 'daily',
      id: 'period-three',
      period: '12:15 PM - 01:45 PM',
      lessons: {
        Monday: 'Biology',
        Tuesday: 'Chemistry',
        Wednesday: 'Computer science',
        Thursday: 'Mathematics',
        Friday: 'Geography',
      },
    },
    {
      kind: 'daily',
      id: 'period-four',
      period: '01:45 PM - 03:00 PM',
      lessons: {
        Monday: 'Sports and clubs',
        Tuesday: 'Library and study',
        Wednesday: 'Practical labs',
        Thursday: 'Art and music',
        Friday: 'Student check-in',
      },
    },
  ];
}
