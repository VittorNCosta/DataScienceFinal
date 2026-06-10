import {
    MovieReportData,
    ReportProvider,
} from "@/modules/catalog/domain/movie/providers/report-provider";
import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import type { MovieStats } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import PDFDocument from "pdfkit";
import { injectable } from "tsyringe";

/** Paleta alinhada ao dashboard (cores do front). */
const COLOR = {
    ink: "#0f172a",
    muted: "#64748b",
    line: "#e2e8f0",
    soft: "#f8fafc",
    accent: "#e50914",
    green: "#16a34a",
    red: "#dc2626",
    gray: "#64748b",
    white: "#ffffff",
} as const;

const MARGIN = 50;

/** Colunas da tabela de filmes (larguras somam a área útil ~495pt). */
const COLS = {
    idx: 24,
    title: 215,
    genre: 110,
    year: 36,
    imdb: 44,
    rating: 66,
} as const;

const ROW_H = 20;

/** Geração de PDF do relatório de filmes usando pdfkit. */
@injectable()
export class PdfKitReportProvider extends ReportProvider {
    async generatePdf(data: MovieReportData): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: MARGIN, size: "A4" });
            const chunks: Buffer[] = [];

            doc.on("data", (chunk: Buffer) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);

            this.render(doc, data);
            doc.end();
        });
    }

    private render(doc: PDFKit.PDFDocument, data: MovieReportData): void {
        const { stats, topMovies } = data;

        this.header(doc);
        let y = 124;

        y = this.sectionTitle(doc, "Visão geral", y);
        y = this.statCards(doc, stats, y + 4) + 22;

        if (stats.byGenre.length > 0) {
            y = this.sectionTitle(doc, "Top gêneros", y);
            y = this.genreBars(doc, stats.byGenre.slice(0, 8), y + 6) + 18;
        }

        y = this.sectionTitle(doc, "Top filmes por nota IMDB", y);
        this.movieTable(doc, topMovies.slice(0, 20), y + 4);

        this.footer(doc);
    }

    /** Faixa de cabeçalho com título e data. */
    private header(doc: PDFKit.PDFDocument): void {
        const w = doc.page.width;
        doc.rect(0, 0, w, 100).fill(COLOR.ink);
        doc.rect(0, 100, w, 4).fill(COLOR.accent);

        doc.fillColor(COLOR.white)
            .font("Helvetica-Bold")
            .fontSize(21)
            .text("Relatório de Filmes", MARGIN, 30);
        doc.fillColor("#cbd5e1")
            .font("Helvetica")
            .fontSize(10)
            .text(
                "Classificação de filmes bem avaliados — Trabalho Final Data Science",
                MARGIN,
                58
            );
        doc.fillColor("#94a3b8")
            .fontSize(9)
            .text(`Gerado em ${new Date().toLocaleString("pt-BR")}`, MARGIN, 74);

        doc.fillColor(COLOR.ink);
    }

    private sectionTitle(
        doc: PDFKit.PDFDocument,
        text: string,
        y: number
    ): number {
        doc.fillColor(COLOR.accent)
            .font("Helvetica-Bold")
            .fontSize(13)
            .text(text, MARGIN, y);
        doc.moveTo(MARGIN, y + 18)
            .lineTo(doc.page.width - MARGIN, y + 18)
            .lineWidth(1)
            .strokeColor(COLOR.line)
            .stroke();
        return y + 26;
    }

    /** Linha de cards com as principais estatísticas. */
    private statCards(
        doc: PDFKit.PDFDocument,
        stats: MovieStats,
        y: number
    ): number {
        const cards: { value: string; label: string; color: string }[] = [
            { value: String(stats.total), label: "Total", color: COLOR.ink },
            {
                value: String(stats.wellRated),
                label: "Bem avaliados",
                color: COLOR.green,
            },
            {
                value: String(stats.notWellRated),
                label: "Não avaliados",
                color: COLOR.red,
            },
            {
                value: String(stats.unclassified),
                label: "Não classif.",
                color: COLOR.gray,
            },
            {
                value:
                    stats.averageImdbScore !== null
                        ? stats.averageImdbScore.toFixed(2)
                        : "-",
                label: "Nota média",
                color: COLOR.accent,
            },
        ];

        const usable = doc.page.width - MARGIN * 2;
        const gap = 8;
        const w = (usable - gap * (cards.length - 1)) / cards.length;
        const h = 56;

        cards.forEach((card, i) => {
            const x = MARGIN + i * (w + gap);
            doc.roundedRect(x, y, w, h, 6)
                .fillAndStroke(COLOR.soft, COLOR.line);
            doc.fillColor(card.color)
                .font("Helvetica-Bold")
                .fontSize(17)
                .text(card.value, x, y + 13, { width: w, align: "center" });
            doc.fillColor(COLOR.muted)
                .font("Helvetica")
                .fontSize(7.5)
                .text(card.label, x, y + 37, { width: w, align: "center" });
        });

        doc.fillColor(COLOR.ink);
        return y + h;
    }

    /** Barras horizontais proporcionais por gênero. */
    private genreBars(
        doc: PDFKit.PDFDocument,
        genres: MovieStats["byGenre"],
        y: number
    ): number {
        const max = genres[0]?.count || 1;
        const rowH = 17;
        const labelW = 120;
        const barX = MARGIN + labelW;
        const barMaxW = doc.page.width - MARGIN - barX - 36;

        genres.forEach((g, i) => {
            const ry = y + i * rowH;
            doc.fillColor("#334155")
                .font("Helvetica")
                .fontSize(9)
                .text(this.truncate(g.genre, 20), MARGIN, ry + 3, {
                    width: labelW - 6,
                    align: "left",
                    lineBreak: false,
                });
            const barW = Math.max(2, (g.count / max) * barMaxW);
            doc.roundedRect(barX, ry + 1, barW, 11, 2).fill(COLOR.accent);
            doc.fillColor(COLOR.ink)
                .font("Helvetica-Bold")
                .fontSize(9)
                .text(String(g.count), barX + barW + 5, ry + 3, {
                    lineBreak: false,
                });
        });

        doc.fillColor(COLOR.ink);
        return y + genres.length * rowH;
    }

    /** Tabela de filmes com cabeçalho fixo por página e linhas zebradas. */
    private movieTable(
        doc: PDFKit.PDFDocument,
        movies: Movie[],
        y: number
    ): void {
        let cursor = this.tableHeader(doc, y);
        const limitY = doc.page.height - MARGIN;

        movies.forEach((movie, index) => {
            if (cursor + ROW_H > limitY) {
                doc.addPage();
                cursor = this.tableHeader(doc, MARGIN);
            }
            this.tableRow(doc, movie, index, cursor);
            cursor += ROW_H;
        });

        // Borda externa da última faixa de linhas.
        doc.rect(MARGIN, y, doc.page.width - MARGIN * 2, 0).strokeColor(
            COLOR.line
        );
    }

    private tableHeader(doc: PDFKit.PDFDocument, y: number): number {
        const usable = doc.page.width - MARGIN * 2;
        doc.rect(MARGIN, y, usable, ROW_H).fill(COLOR.ink);
        doc.fillColor(COLOR.white).font("Helvetica-Bold").fontSize(8.5);

        const cells: [string, number, "left" | "center"][] = [
            ["#", COLS.idx, "center"],
            ["Título", COLS.title, "left"],
            ["Gênero", COLS.genre, "left"],
            ["Ano", COLS.year, "center"],
            ["IMDB", COLS.imdb, "center"],
            ["Classificação", COLS.rating, "center"],
        ];

        let x = MARGIN;
        for (const [text, width, align] of cells) {
            doc.text(text, x + 4, y + 6, { width: width - 8, align });
            x += width;
        }

        doc.fillColor(COLOR.ink);
        return y + ROW_H;
    }

    private tableRow(
        doc: PDFKit.PDFDocument,
        movie: Movie,
        index: number,
        y: number
    ): void {
        const usable = doc.page.width - MARGIN * 2;
        if (index % 2 === 1) {
            doc.rect(MARGIN, y, usable, ROW_H).fill(COLOR.soft);
        }

        const score = movie.imdbScore !== null ? movie.imdbScore.toFixed(1) : "-";
        const rating = this.ratingLabel(movie.isWellRated);

        const cells: [string, number, "left" | "center", string][] = [
            [String(index + 1), COLS.idx, "center", COLOR.muted],
            [this.truncate(movie.title, 42), COLS.title, "left", COLOR.ink],
            [this.truncate(movie.genre ?? "-", 22), COLS.genre, "left", COLOR.muted],
            [
                movie.releaseYear !== null ? String(movie.releaseYear) : "-",
                COLS.year,
                "center",
                COLOR.muted,
            ],
            [score, COLS.imdb, "center", COLOR.ink],
            [rating.text, COLS.rating, "center", rating.color],
        ];

        doc.font("Helvetica").fontSize(8.5);
        let x = MARGIN;
        for (const [text, width, align, color] of cells) {
            doc.fillColor(color).text(text, x + 4, y + 6, {
                width: width - 8,
                align,
                lineBreak: false,
            });
            x += width;
        }

        doc.moveTo(MARGIN, y + ROW_H)
            .lineTo(MARGIN + usable, y + ROW_H)
            .lineWidth(0.5)
            .strokeColor(COLOR.line)
            .stroke();
        doc.fillColor(COLOR.ink);
    }

    private ratingLabel(value: boolean | null): {
        text: string;
        color: string;
    } {
        if (value === null) return { text: "—", color: COLOR.muted };
        return value
            ? { text: "Bem avaliado", color: COLOR.green }
            : { text: "Não", color: COLOR.red };
    }

    private footer(doc: PDFKit.PDFDocument): void {
        const y = doc.page.height - 32;
        doc.fillColor(COLOR.muted)
            .font("Helvetica")
            .fontSize(8)
            .text(
                "Trabalho Final Data Science — pipeline ETL + Random Forest",
                MARGIN,
                y,
                { width: doc.page.width - MARGIN * 2, align: "center" }
            );
        doc.fillColor(COLOR.ink);
    }

    private truncate(text: string, max: number): string {
        return text.length > max ? `${text.slice(0, max - 1)}…` : text;
    }
}
