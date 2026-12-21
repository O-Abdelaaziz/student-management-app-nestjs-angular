import { Component, Injector, OnInit, afterNextRender, inject, signal } from '@angular/core';
import { AcademicResultResponse } from '../../../shared/payload/responses/academic-result-response';
import { AcademicService } from '../../../shared/services/academic.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface GradeEntry {
  readonly subject: string;
  readonly grade: string;
}

interface AcademicReportView {
  readonly id: string;
  readonly term: string;
  readonly academicYear: string;
  readonly grades: readonly GradeEntry[];
}

@Component({
  selector: 'app-report',
  standalone: true,
  styleUrl: './report.component.css',
  templateUrl: './report.component.html',
})
export class ReportComponent implements OnInit {
  private readonly _academicService = inject(AcademicService);
  private readonly _injector = inject(Injector);

  protected readonly reports = signal<readonly AcademicReportView[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly printingTermId = signal<string | null>(null);
  protected readonly isPreparingPrint = signal(false);

  ngOnInit(): void {
    void this.loadReports();
  }

  protected async loadReports(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const results = await this._academicService.getMyResults();
      this.reports.set(results.map((result) => this.toReportView(result)));
    } catch (error: unknown) {
      this.errorMessage.set(getHttpErrorMessage(error, 'Unable to load your academic reports.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  protected printTerm(termId?: string): void {
    this.printingTermId.set(termId ?? null);
    this.isPreparingPrint.set(true);

    afterNextRender(
      () => {
        try {
          window.print();
        } finally {
          this.printingTermId.set(null);
          this.isPreparingPrint.set(false);
        }
      },
      { injector: this._injector },
    );
  }

  private toReportView(result: AcademicResultResponse): AcademicReportView {
    return {
      id: result.id,
      term: result.term
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
      academicYear: result.academicYear,
      grades: Object.entries(result.grades).map(([subject, grade]) => ({
        subject,
        grade,
      })),
    };
  }
}
