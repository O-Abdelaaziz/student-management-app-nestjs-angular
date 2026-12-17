/*
  Warnings:

  - A unique constraint covering the columns `[student_id,term,academic_year]` on the table `academic_results` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "academic_results_student_id_term_academic_year_key" ON "academic_results"("student_id", "term", "academic_year");
