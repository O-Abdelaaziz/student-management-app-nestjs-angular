import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface AboutCard {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

interface WorkflowStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-about',
  styleUrl: './about.component.css',
  templateUrl: './about.component.html',
})
export class AboutComponent {
  protected readonly capabilities: readonly AboutCard[] = [
    {
      icon: '🏫',
      title: 'Coordinate classrooms',
      description:
        'Administrators can organize classrooms and assign teachers and students. Teachers can review their rosters, and students can see their classmates.',
    },
    {
      icon: '📚',
      title: 'Keep academic progress together',
      description:
        'Teachers can record academic results, while students can review the results associated with their own account.',
    },
    {
      icon: '🔐',
      title: 'Make each role clear',
      description:
        'Admin, teacher, and student accounts have distinct tools and views suited to their responsibilities.',
    },
  ];

  protected readonly workflow: readonly WorkflowStep[] = [
    {
      number: '01',
      title: 'Set up the learning space',
      description:
        'Administrators create classrooms and organize teacher and student assignments.',
    },
    {
      number: '02',
      title: 'Manage classes and results',
      description:
        'Teachers access their student rosters and submit academic results.',
    },
    {
      number: '03',
      title: 'Review your school information',
      description:
        'Students can see their classmates and check their academic results.',
    },
  ];
}
