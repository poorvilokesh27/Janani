from __future__ import annotations

from copy import deepcopy
from io import BytesIO
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


ROOT = Path(r"C:\Users\POORVI LOKESH\OneDrive\Desktop\SCR project")
DOWNLOADS = Path(r"C:\Users\POORVI LOKESH\Downloads")
FRONT_TEMPLATE = DOWNLOADS / "Front_page_SCR (2).docx"
CHAPTER_TEMPLATE = DOWNLOADS / "Chapter_SCR (2).docx"
SOURCE_REPORT = ROOT / "JANANI_Societal_Project_Report_1BSOP308.docx"
OUTPUT = ROOT / "JANANI_SCR_Final_Report.docx"

STUDENTS = [
    ("POORVI L", "1BY25AI170"),
    ("SAKSHI B M", "1TD25AI070"),
    ("SANDHYA", "1TD25AI072"),
    ("MOULYA V", "1BY25AI142"),
]
TITLE = "JANANI - A Website for Maternal Health, Emergency Hospital Access, and Women's Reproductive Wellness"
GUIDE = "Dr. Murthy S V N"


def set_paragraph(paragraph, text, *, size=12, bold=None, align=None):
    paragraph.clear()
    run = paragraph.add_run(text)
    run.font.name = "Times New Roman"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if align is not None:
        paragraph.alignment = align
    return paragraph


def set_cell(cell, text, *, size=12, bold=None):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    set_paragraph(paragraph, text, size=size, bold=bold)
    for paragraph in cell.paragraphs:
        paragraph.paragraph_format.space_after = Pt(2)


def add_after(paragraph, text="", *, style="Normal", size=12, bold=None):
    new_xml = OxmlElement("w:p")
    paragraph._p.addnext(new_xml)
    from docx.text.paragraph import Paragraph

    new_paragraph = Paragraph(new_xml, paragraph._parent)
    new_paragraph.style = style
    if text:
        set_paragraph(new_paragraph, text, size=size, bold=bold)
    return new_paragraph


def add_picture_after(paragraph, image, caption, *, width=5.8):
    picture_paragraph = add_after(paragraph)
    picture_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    picture_paragraph.add_run().add_picture(BytesIO(image), width=Inches(width))
    caption_paragraph = add_after(
        picture_paragraph,
        caption,
        size=10,
    )
    caption_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption_paragraph.paragraph_format.space_after = Pt(5)
    return caption_paragraph


def set_cell_picture(cell, image, caption):
    paragraph = cell.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run().add_picture(BytesIO(image), width=Inches(5.4))
    caption_paragraph = cell.add_paragraph(caption)
    caption_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in caption_paragraph.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(10)


def set_document_fonts(document):
    normal = document.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    for paragraph in document.paragraphs:
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
            run._element.get_or_add_rPr().get_or_add_rFonts().set(
                qn("w:eastAsia"), "Times New Roman"
            )
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.font.name = "Times New Roman"
                        run.font.size = Pt(12)
                        run._element.get_or_add_rPr().get_or_add_rFonts().set(
                            qn("w:eastAsia"), "Times New Roman"
                        )
    for section in document.sections:
        for part in (section.header, section.footer):
            for paragraph in part.paragraphs:
                for run in paragraph.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(12)
                    run._element.get_or_add_rPr().get_or_add_rFonts().set(
                        qn("w:eastAsia"), "Times New Roman"
                    )
    heading_names = {
        "CERTIFICATE", "VIVA-VOICE", "DEPARTMENT VISION AND MISSION",
        "PROGRAM EDUCATIONAL OBJECTIVES (PEOS) AND PROGRAM SPECIFIC OUTCOMES (PSOS)",
        "SUSTAINABLE DEVELOPMENT GOALS (SDGS) MAPPING", "ABSTRACT",
        "ACKNOWLEDGEMENT", "DECLARATION", "TABLE OF CONTENTS",
        "LIST OF TABLES", "LIST OF FIGURES",
    }
    for paragraph in document.paragraphs:
        if paragraph.text.strip().upper() in heading_names:
            for run in paragraph.runs:
                run.font.size = Pt(16)
                run.bold = True


def source_figures(source):
    figures = {}
    for index, paragraph in enumerate(source.paragraphs):
        caption = paragraph.text.strip()
        if not caption.startswith("Figure "):
            continue
        if index == 0:
            continue
        image_paragraph = source.paragraphs[index - 1]
        blips = image_paragraph._p.xpath(".//a:blip")
        if blips:
            figures[caption] = source.part.related_parts[
                blips[0].get(qn("r:embed"))
            ].blob
    return figures


def update_front(front):
    paragraphs = front.paragraphs
    set_paragraph(paragraphs[16], f"“{TITLE}”", size=18, bold=True)
    for index, (name, usn) in zip((25, 27, 29, 31), STUDENTS):
        set_paragraph(paragraphs[index], f"{STUDENTS.index((name, usn)) + 1}. {name} ({usn})")
    set_paragraph(paragraphs[36], GUIDE, size=14, bold=True)
    set_paragraph(paragraphs[38], "Project Guide", size=12)
    certificate = (
        "This is to certify that the Societal Project work – 1BSOP308 entitled "
        f"“{TITLE}” is a bonafide work carried out by "
        + ", ".join(f"{name} ({usn})" for name, usn in STUDENTS[:-1])
        + f", and {STUDENTS[-1][0]} ({STUDENTS[-1][1]}), in partial fulfillment "
        "for the award of the Bachelor of Engineering degree in Artificial "
        "Intelligence and Machine Learning from Visvesvaraya Technological "
        "University, Belagavi, during the academic year 2026–2027."
    )
    set_paragraph(paragraphs[54], certificate)
    abstract = (
        "JANANI is a multilingual maternal and reproductive health web platform "
        "developed to improve care continuity, emergency preparedness, and access "
        "to reliable health education. Built with React, Express, TypeScript, "
        "Prisma, and MySQL, it provides pregnancy tracking, health logs, appointment "
        "and vaccination reminders, scheme guidance, reproductive-health resources, "
        "nearby facility discovery, and a safety-bounded educational chatbot. The "
        "system supports English, Kannada, and Hindi, with consent-based location "
        "use and privacy controls. Automated builds and selected API and unit tests "
        "verify key functions. JANANI provides general information only and does "
        "not replace professional medical advice or emergency services."
    )
    set_paragraph(paragraphs[123], abstract)
    set_paragraph(
        paragraphs[155],
        f"We are deeply grateful to our Project Guide, {GUIDE}, Project Guide, "
        "Department of Artificial Intelligence and Machine Learning, for valuable "
        "guidance, technical inputs, and constructive feedback throughout this project.",
    )
    set_paragraph(
        paragraphs[156],
        "We also acknowledge the support and cooperation of everyone associated "
        "with this work. Finally, we thank the faculty and staff of the AIML "
        "Department, our parents, and friends for their encouragement in completing "
        "this Societal Project.",
    )
    for index, (name, usn) in zip((158, 159, 160, 161), STUDENTS):
        set_paragraph(paragraphs[index], f"{name} ({usn})")
    set_paragraph(
        paragraphs[173],
        f"We hereby declare that the Societal Project (1BSOP308) titled “{TITLE}” "
        "is an original record of work undertaken in partial fulfillment of the "
        "Bachelor of Engineering degree in Artificial Intelligence and Machine "
        "Learning from Visvesvaraya Technological University, Belagavi, during "
        f"the academic year 2026–2027, under the guidance of {GUIDE}.",
    )
    set_paragraph(
        paragraphs[175],
        "We also declare that this Societal Project report has not been submitted "
        "for the award of any degree, diploma, associateship, fellowship, or other "
        "title elsewhere.",
    )

    set_cell(
        front.tables[0].cell(0, 0),
        f"_______________________ {GUIDE}\nProject Guide\nDepartment of AI & ML",
        size=11,
    )

    sdg = front.tables[4]
    for cell in sdg.rows[0].cells:
        set_cell(cell, "")
    sdg_values = [
        (
            "SDG 3",
            "Good Health and Well-being",
            "Supports antenatal continuity, immunization reminders, postpartum "
            "education, reproductive-health literacy, and emergency escalation.",
            "Month-wise pregnancy guidance; scheduled reminders; safety rules "
            "and nearest Anganwadi API tests (4/4 passing).",
        ),
        (
            "SDG 5",
            "Gender Equality",
            "Offers private, stigma-aware menstrual, contraception, PCOS/PCOD, "
            "and maternal-welfare information.",
            "English, Kannada, and Hindi interfaces; authenticated personal logs "
            "and consent records.",
        ),
        (
            "SDG 10",
            "Reduced Inequalities",
            "Reduces language and geographic barriers through regional-language "
            "content and opt-in facility discovery.",
            "Three supported interface languages; OpenStreetMap facility search "
            "and location failover tests (5/5 passing).",
        ),
    ]
    for row_index, values in enumerate(sdg_values, start=2):
        for col_index, value in enumerate(values):
            set_cell(sdg.cell(row_index, col_index), value, size=10)

    students_table = front.tables[5]
    for col_index, (name, usn) in enumerate(STUDENTS, start=1):
        set_cell(students_table.cell(1, col_index), usn, size=10)
        set_cell(students_table.cell(2, col_index), name, size=10)

    toc_first = front.tables[6]
    first_entries = [
        ("Chapter 1", "Chapter 1", "Introduction"),
        ("1.1", "1.1", "Background"),
        ("1.2", "1.2", "Motivation"),
        ("1.3", "1.3", "Problem Statement and Objectives"),
        ("1.4", "1.4", "Scope, Constraints and Assumptions"),
        ("Chapter 2", "Chapter 2", "Literature Survey"),
        ("2.1", "2.1", "Literature Survey"),
        ("2.2", "2.2", "Existing System / Current Practice"),
        ("2.3", "2.3", "Comparative Analysis"),
        ("2.4", "2.4", "Research Gap"),
        ("Chapter 3", "Chapter 3", "Proposed Solution and Methodology"),
        ("3.1", "3.1", "Proposed Solution"),
        ("3.2", "3.2", "System Architecture / Conceptual Framework"),
        ("3.3", "3.3", "Methodology / Project Workflow"),
        ("3.4", "3.4", "Requirements"),
        ("3.5", "3.5", "Ethical, Safety and Sustainability Considerations"),
    ]
    for row_index, values in enumerate(first_entries, start=1):
        row = toc_first.rows[row_index]
        if len(row.cells) == 5:
            row_values = (*values, "", "")
        elif len(row.cells) == 4:
            row_values = (values[0], values[2], values[2], values[2])
        else:
            raise ValueError(f"Unexpected table-of-contents row width: {len(row.cells)}")
        for col_index, value in enumerate(row_values):
            set_cell(row.cells[col_index], value, size=10)

    toc_second = front.tables[7]
    second_entries = [
        ("Chapter 4", "Chapter 4", "Implementation"),
        ("4.1", "4.1", "System Design and Architecture"),
        ("4.2", "4.2", "Data Collection and Pre-processing"),
        ("4.3", "4.3", "Tools, Technologies and Resources"),
        ("4.4", "4.4", "Application Development and Implementation"),
        ("4.5", "4.5", "Implementation Screenshots"),
        ("Chapter 5", "Chapter 5", "Testing, Validation and Results"),
        ("5.1", "5.1", "Experimental Setup and Validation"),
        ("5.2", "5.2", "Performance Evaluation Metrics"),
        ("5.3", "5.3", "Results and Analysis"),
        ("5.4", "5.4", "User Feedback"),
        ("5.5", "5.5", "Limitations"),
        ("Chapter 6", "Chapter 6", "Conclusion and Future Scope"),
        ("6.1", "6.1", "Conclusion"),
        ("6.2", "6.2", "Future Scope"),
        ("", "", "References"),
    ]
    for row_index, values in enumerate(second_entries, start=0):
        row = toc_second.rows[row_index]
        row_values = values if row_index == 0 else values[:2]
        if len(row.cells) != len(row_values):
            raise ValueError(f"Unexpected chapter-index row width at row {row_index}")
        for col_index, value in enumerate(row_values):
            set_cell(row.cells[col_index], value, size=10)

    tables_list = front.tables[8]
    table_entries = [
        ("Table 2.1", "Comparative Analysis of Maternal and Reproductive Digital Health Studies"),
        ("Table 3.1", "Hardware, Software, Data, and External Service Requirements"),
        ("Table 4.1", "Modular REST API Endpoints and Responsibilities"),
        ("Table 5.1", "Automated Build, Bundle, and Unit/API Verification Summary"),
    ]
    for row_index, (number, title) in enumerate(table_entries, start=1):
        set_cell(tables_list.cell(row_index, 0), number, size=10)
        set_cell(tables_list.cell(row_index, 1), title, size=10)
    for row_index in range(1 + len(table_entries), len(tables_list.rows)):
        for cell in tables_list.rows[row_index].cells:
            set_cell(cell, "")

    figures_list = front.tables[9]
    figure_entries = [
        ("Fig. 3.1", "Four-tier system architecture of the JANANI platform"),
        ("Fig. 3.2", "Iterative engineering methodology and project workflow"),
        ("Fig. 4.3", "JANANI landing page and care modules"),
        ("Fig. 4.4", "Personalized care dashboard"),
        ("Fig. 4.5", "Month-wise pregnancy tracker"),
        ("Fig. 4.6", "Government schemes and support module"),
        ("Fig. 4.7", "Nearby hospitals and Anganwadi locator"),
        ("Fig. 4.8", "Safety-bounded JANANI educational assistant"),
    ]
    for row_index, (number, title) in enumerate(figure_entries, start=1):
        set_cell(figures_list.cell(row_index, 0), number, size=10)
        set_cell(figures_list.cell(row_index, 1), title, size=10)
    for row_index in range(1 + len(figure_entries), len(figures_list.rows)):
        for cell in figures_list.rows[row_index].cells:
            set_cell(cell, "")


def update_chapters(chapters, source):
    p = chapters.paragraphs

    body = {
        4: "Maternal and neonatal outcomes depend on timely, continuous contact with qualified services from pregnancy through postpartum recovery. In India, primary health centres, community health centres, Anganwadi centres, and ASHA workers provide essential community-level support. Public programmes such as JSY, JSSK, PMSMA, SUMAN, and Poshan 2.0 complement this network, but women still need clear, accessible information about care schedules and entitlements.",
        5: "Many families track antenatal visits, iron-folic acid supplementation, and immunization using paper MCP cards or informal reminders. Relocation, limited connectivity, language barriers, and fragmented portals can make records, local hospitals, and welfare information harder to find. Women also need accessible education on menstrual health, contraception, PCOS/PCOD, postpartum recovery, and newborn care.",
        6: "Digital health tools can supplement, but must not replace, clinicians and community health workers. A single, responsive service can connect stage-appropriate guidance, user-managed logs, reminders, public information, and opt-in local facility search.",
        7: "JANANI addresses this continuity gap as a multilingual web application. Its educational chatbot uses deterministic safety rules and grounded responses; it is deliberately not a diagnostic or medication-advice system.",
        8: "The project therefore combines practical care-navigation features with explicit limits on clinical claims, location sharing, and third-party data use.",
        10: "Affordable smartphones and mobile broadband make a browser-based companion feasible for users who cannot rely on a single clinic portal or a dedicated device. JANANI aims to make reliable general information and routine organization easier to access in English, Kannada, or Hindi.",
        11: "The team also prioritized safety over novelty: the platform does not identify medicines, prescribe treatment, or interpret scans. Emergency symptoms are directed toward 112 or a hospital, and location sharing is initiated by the user.",
        13: "Problem statement: Pregnant women, new mothers, and women seeking reproductive-health information lack one accessible, multilingual platform that combines routine care organization, trusted public information, and nearby facility discovery while respecting clinical safety and privacy.",
        14: "Objectives: (1) provide English, Kannada, and Hindi onboarding; (2) support pregnancy guidance and personal health logs; (3) schedule appointment and vaccination reminders; (4) present welfare schemes and reproductive-health education; (5) enable user-initiated nearby facility search; and (6) provide a safety-bounded educational assistant.",
        17: "Scope: JANANI includes authentication, pregnancy guidance, health and cycle logs, reminders, educational content, scheme summaries, a nearby hospital/Anganwadi finder, and a multilingual chatbot. It is designed as a responsive web application with a REST API and relational database.",
        18: "Constraints and assumptions: users need a modern browser and internet access; location search requires explicit permission; OpenStreetMap coverage may be incomplete; live email/SMS and Gemini integrations require provider credentials; and all health content requires qualified review. JANANI is not a medical record system, emergency dispatcher, diagnostic service, or substitute for in-person care.",
        21: "This review synthesizes peer-reviewed work published from 2022 to 2025 across digital maternal care, reminder systems, spatial referral, conversational agents, reproductive-health education, and data privacy. The source project report documents a review of 29 studies from IEEE, Springer Nature, Elsevier, ACM, and related public-health venues; the references are listed at the end of this report.",
        24: "The literature points to complementary approaches rather than one stand-alone solution. Predictive models can identify risk in carefully selected datasets, while patient-facing digital tools improve continuity only when integrated with understandable guidance and existing care pathways. SMS studies report value where messages are timely, readable, and localized; GIS studies improve discovery but depend on reliable facility data. Conversational agents can improve access to education, but general-purpose models may produce confident clinical errors. Across these strands, privacy, language, connectivity, and trust remain recurring design requirements.",
        26: "Current support is fragmented across paper MCP cards, clinic visits, separate government portals, general-purpose cycle trackers, and map applications. These channels may each serve a need, but they do not consistently connect antenatal schedules, reproductive-health learning, scheme awareness, reminders, and local facility discovery. Some tools assume English, fixed cycle lengths, or continuous connectivity; map listings may be incomplete or unverified.",
        28: "Compared with paper records, JANANI can present timely reminders and user-entered logs. Compared with single-purpose pregnancy or cycle applications, it spans pregnancy, postpartum, and broader reproductive-health education. Compared with general map searches, it adds an opt-in nearby Anganwadi directory lookup. Unlike unrestricted health chatbots, its emergency and medicine-related pathways apply deterministic safety responses before any optional grounded educational response. These distinctions describe intended capabilities, not proven clinical outcomes.",
        30: "The reviewed systems rarely combine multilingual reproductive-life-stage education, persistent reminders, public scheme summaries, nearby facility discovery, and a conservative non-diagnostic assistant in one privacy-aware experience. JANANI addresses this integration gap through a modular platform while retaining important limitations: local content needs verification, mapping data can be incomplete, and real-world usability and health outcomes have not yet been established through a formal field study.",
        32: "The review emphasizes patient-facing and community-level tools rather than training a clinical prediction model. No medical dataset is used to diagnose users, estimate pregnancy risk, or recommend treatment in JANANI.",
        33: "Implementation evidence is reported separately from clinical evidence: builds and selected automated tests validate software behaviour, not maternal-health outcomes or treatment effectiveness.",
        34: "Twenty-nine references are included in the source report bibliography. Each is retained in the References section for traceability; external findings are not presented as results from JANANI.",
        42: "JANANI brings together pregnancy tracking, user-entered health logs, appointment reminders, public scheme information, reproductive-health education, postpartum/newborn guidance, location-based facility discovery, and a safety-bounded chatbot. Features are presented as informational and organizational support, with clear escalation to qualified care for urgent concerns.",
        44: "The application uses a client–server design. A React/Vite browser client communicates with an Express/TypeScript REST API. Authentication, validation, safety checks, reminder scheduling, and domain logic are handled on the server. Prisma connects the API to MySQL; optional services include email, SMS, OpenStreetMap, and a grounded chatbot provider. Secrets remain server-side.",
        45: "The architecture separates the presentation layer, protected API, domain services, and database/external integrations. This separation limits credential exposure and allows location and notification services to fail independently.",
        47: "The workflow begins with societal problem definition and literature review, followed by requirements and safety-boundary definition. The team then implemented the frontend and API modules, connected persistence and optional external services, and verified selected features using production builds and automated tests. Feedback from internal academic walkthroughs informed safety and privacy refinements.",
        49: "Hardware: a smartphone or computer with a modern browser; development host with a current Node.js runtime and MySQL. Software: React, Vite, JavaScript/TypeScript, Express, Prisma, MySQL, and Docker for local services. Data: user-entered profile, pregnancy, cycle, and reminder records; educational and scheme content; and facility data where available. External services such as email, SMS, Gemini, and OpenStreetMap are optional and require configuration or connectivity.",
        51: "Ethical and safety measures include explicit location permission, stoppable live tracking, protected account data, server-side secrets, non-diagnostic responses, and emergency escalation to 112 or a hospital. Scheme and facility details must be checked against authoritative local sources. The platform supports SDGs 3, 5, and 10 through general access to health education, reproductive-health information, and language-aware navigation; these are design contributions, not measured health-impact claims.",
        55: "Testing focused on build integrity, API validation, facility lookup, and location-service parsing/failover. Tests use controlled inputs and mocks where noted; they do not constitute clinical validation or a live-provider integration test.",
        58: "JANANI is organized into modular frontend routes and backend services for authentication, pregnancy details, reminders, notifications, facilities, schemes, and educational content. Protected endpoints validate input and use authenticated user context before accessing personal records.",
        59: "Data collection is limited to information entered by the user and configured educational, scheme, and facility records. The project does not train a diagnostic model on patient data. Location coordinates are requested only for a user-initiated lookup and are sent to the relevant map or registered-facility service to return nearby results.",
        60: "The client uses React, Vite, React Router, and Lucide icons. The API uses Node.js, Express, TypeScript, Prisma, and MySQL. Authentication uses JWT and password hashing; input validation and security middleware protect API routes. Email, SMS, map search, and the optional Gemini service require external configuration.",
        62: "No machine-learning diagnostic model was developed. The conversational feature uses deterministic rules to intercept emergency, diagnosis, and medication requests; remaining general-education questions may use a grounded language model when configured. The fallback path remains informational and does not claim to diagnose or prescribe.",
        65: "The recorded verification results include a successful backend TypeScript build and frontend production build. The nearest-Anganwadi API suite passed 4 of 4 tests, and location-service unit tests passed 5 of 5 cases, including coordinate validation, nearest valid contact selection, and secondary-server failover. A separate legacy foundation test suite failed to compile because it imports a JavaScript module without TypeScript declarations; this limitation is reported rather than hidden.",
        69: "The evaluation is limited to software behaviour observed in the available automated checks. No external clinical trial, production deployment, or formal user study is claimed.",
        73: "Build and test commands were run against the project code. Facility API tests used mocked database access; location unit tests exercised parsing, distance selection, offline errors, and failover. Live email, SMS, database-persistence workflows, and Gemini responses were not validated with production credentials.",
        74: "Measured software checks: backend TypeScript compilation completed with zero type errors; the frontend production bundle transformed 1,586 modules; facility API tests passed 4/4; location-service tests passed 5/5. The main JavaScript bundle was reported as 507.87 kB raw and 143.73 kB gzipped, slightly above Vite's 500 kB advisory threshold.",
        75: "Results support the tested software functions only. The API rejects invalid coordinates and unauthenticated requests; the nearest-facility tests select a registered Anganwadi with a valid phone number; and location parsing handles missing coordinates and retries a secondary Overpass endpoint. Build success and test counts do not establish clinical accuracy, improved care access, or health outcomes.",
        76: "Internal team walkthroughs and academic review highlighted the need to remove medicine-identification concepts, distinguish registered centre contacts from personal worker numbers, and explain location sharing before searching. No formal external interviews with pregnant women or ASHA workers are claimed.",
        77: "Limitations include incomplete community-mapped facility coverage, unverified demo data, untested live provider integrations, a frontend bundle slightly above the advisory threshold, and the absence of formal field usability or longitudinal outcome evaluation. One legacy test suite has a TypeScript import/declaration issue and should be corrected before treating the full suite as passing.",
        70: "JANANI demonstrates how a multilingual web application can bring together maternal-care organization, reproductive-health education, scheme awareness, facility discovery, and conservative conversational support. The implementation uses a React client, a protected Express/TypeScript API, and a Prisma/MySQL data layer. The available build and targeted test results validate selected software paths, while the literature review and design constraints make clear that the project is not a clinically validated service.",
        71: "Future work should verify scheme and facility records with authorized local partners; improve accessibility and Kannada/Hindi content review; add route-level code splitting; repair and extend the legacy test suite; and validate reminders and persistence in a controlled environment. Any pilot should use informed consent, qualified clinical oversight, privacy safeguards, and formal ethics review before measuring usability or health outcomes.",
    }

    for index, text in body.items():
        set_paragraph(p[index], text)

    set_paragraph(p[15], "1.4 Scope, Constraints and Assumptions", size=14, bold=True)
    set_paragraph(p[27], "2.3 Comparative Analysis", size=14, bold=True)
    set_paragraph(p[29], "2.4 Research Gap", size=14, bold=True)
    set_paragraph(p[52], "CHAPTER-5", size=16, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_paragraph(p[63], "CHAPTER-5", size=16, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_paragraph(p[67], "CHAPTER-6", size=16, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

    implementation = chapters.tables[0]
    implementation_text = [
        "4.1 System Design and Architecture\nThe client, API, database, and optional external services are separated into modules. Authentication and input validation protect personal endpoints; the frontend communicates through the /api interface.",
        "4.2 Data Collection and Pre-processing\nThe platform stores user-entered profile, pregnancy, cycle, and reminder data. Educational content and facility records are configured separately. No clinical training dataset or automated diagnosis is used.",
        "4.3 Tools, Technologies and Resources\nReact, Vite, React Router, Express, TypeScript, Prisma, MySQL, JWT, bcrypt, and Docker support the application. OpenStreetMap, email, SMS, and Gemini are optional external integrations.",
        "4.4 Application Development and Implementation\nThe project implements multilingual onboarding, pregnancy guidance, health logs, reminders, scheme and reproductive-health resources, nearby facilities, and a chatbot with deterministic safety boundaries.",
        "4.5 Implementation Screenshots",
    ]
    for row_index, text in enumerate(implementation_text):
        set_cell(implementation.cell(row_index, 0), text, size=11, bold=row_index == 4)

    result_table = chapters.tables[1]
    result_text = [
        "5.1 Experimental Setup and Validation\nBackend compilation and frontend production builds were run. Facility tests used mocked persistence; location tests exercised coordinate checks, result parsing, distance selection, and failover.",
        "5.2 Performance Evaluation Metrics\nObserved checks: backend TypeScript build passed; frontend build transformed 1,586 modules; facility API 4/4 tests passed; location service 5/5 tests passed. Main bundle: 507.87 kB raw, 143.73 kB gzipped.",
        "5.3 Results and Analysis\nSelected API and unit tests verified invalid-coordinate rejection, authentication requirements, selection of a nearby Anganwadi with a valid number, and secondary Overpass-server retry. These are software checks, not clinical outcomes.",
        "5.4 User Feedback\nInternal project walkthroughs informed the removal of medicine-identification concepts and improved privacy and contact-source disclosures. No formal external user study was conducted.",
        "5.5 Limitations\nExternal services and live notifications were not tested with production credentials; map coverage and demo data may be incomplete; formal field evaluation is pending; and a legacy test suite has a TypeScript import issue.",
    ]
    for row_index, text in enumerate(result_text):
        set_cell(result_table.cell(row_index, 0), text, size=11)

    conclusion = chapters.tables[2]
    set_cell(
        conclusion.cell(0, 0),
        "6.1 Conclusion\nJANANI integrates multilingual maternal and reproductive-health education, pregnancy tracking, personal logs, reminders, scheme information, nearby facility discovery, and a safety-bounded chatbot. The implementation and selected automated checks demonstrate software functionality; they do not establish clinical effectiveness or replace qualified care.",
        size=11,
    )
    set_cell(
        conclusion.cell(1, 0),
        "6.2 Future Scope\nVerify local facility and scheme data; complete language and accessibility reviews; repair and extend automated tests; improve bundle loading; validate live integrations in a controlled environment; and conduct consent-based usability research with appropriate clinical and ethics oversight.",
        size=11,
    )

    refs = [
        paragraph.text.strip()
        for paragraph in source.paragraphs
        if paragraph.text.strip().startswith("[")
        and len(paragraph.text.strip()) > 20
    ]
    refs = list(dict.fromkeys(refs))
    if refs:
        set_paragraph(p[79], refs[0])
        for reference in refs[1:]:
            inserted = add_after(p[79], reference)
            p[79] = inserted

    figures = source_figures(source)
    architecture_caption = "Figure 3.1: Four-tier system architecture of the JANANI platform."
    workflow_caption = "Figure 3.2: Iterative engineering methodology and project workflow."
    if architecture_caption in figures:
        add_picture_after(p[44], figures[architecture_caption], architecture_caption)
    if workflow_caption in figures:
        add_picture_after(p[47], figures[workflow_caption], workflow_caption)

    screenshot_figures = [
        ("Figure 4.3: JANANI landing page presenting core care modules and theme/language controls.",
         "Figure 4.4: Personalized care dashboard with reminders and quick emergency actions."),
        ("Figure 4.5: Month-wise Pregnancy Tracker with developmental guidance and warning-sign alerts.",
         "Figure 4.6: Government Schemes & Support module."),
        ("Figure 4.7: Nearby Hospitals and Anganwadi Locator with location privacy disclosures.",
         "Figure 4.8: JANANI educational assistant with safety boundaries."),
    ]
    image_row = implementation.cell(4, 0)
    for figure_caption in screenshot_figures[0] + screenshot_figures[1] + screenshot_figures[2]:
        if figure_caption in figures:
            set_cell_picture(image_row, figures[figure_caption], figure_caption)

    set_document_fonts(chapters)
    major_headings = {
        "CHAPTER-1", "CHAPTER-2", "CHAPTER-3", "CHAPTER-4", "CHAPTER-5",
        "CHAPTER-6", "INTRODUCTION", "LITERATURE SURVEY",
        "PROPOSED SOLUTION AND METHODOLOGY", "TESTING", "IMPLEMENTATION",
        "TESTING, VALIDATION AND RESULTS", "CONCLUSION AND FUTURE SCOPE",
        "REFERENCES",
    }
    for paragraph in chapters.paragraphs:
        text = paragraph.text.strip()
        if text in major_headings:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                run.font.name = "Times New Roman"
                run.font.size = Pt(16)
                run.bold = True
        elif text and (paragraph.style.name == "Heading 1" or text.startswith(("1.", "2.", "3.", "4.", "5.", "6."))):
            for run in paragraph.runs:
                run.font.name = "Times New Roman"
                run.font.size = Pt(14)
                run.bold = True


def main():
    if not FRONT_TEMPLATE.exists() or not CHAPTER_TEMPLATE.exists():
        raise FileNotFoundError("One or both supplied Word templates could not be found.")
    if not SOURCE_REPORT.exists():
        raise FileNotFoundError("The JANANI source report could not be found.")

    front = Document(FRONT_TEMPLATE)
    source = Document(SOURCE_REPORT)
    chapters = Document(CHAPTER_TEMPLATE)
    update_front(front)
    update_chapters(chapters, source)
    set_document_fonts(front)
    front.save(OUTPUT.with_name("JANANI_SCR_Front_Populated.docx"))
    chapters.save(OUTPUT.with_name("JANANI_SCR_Chapters_Populated.docx"))
    print(f"Generated populated template parts and {len(source_figures(source))} source figures.")
    print(f"Front: {OUTPUT.with_name('JANANI_SCR_Front_Populated.docx')}")
    print(f"Chapters: {OUTPUT.with_name('JANANI_SCR_Chapters_Populated.docx')}")


if __name__ == "__main__":
    main()
