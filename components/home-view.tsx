import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { SiteFooter, SiteHeader } from "./chrome";
import { EmploymentPostCard, type EmploymentPostCardData } from "./employment-post-card";
import { PublicExamConcoursCard, type PublicExamConcoursCardData } from "./public-exam-concours-card";
import { PublicOnlineEmploymentCard, type PublicOnlineEmploymentCardData } from "./public-online-employment-card";
import { PublicManagerCompanyCard, type PublicManagerCompanyCardData } from "./public-manager-company-card";
import { PublicTrainingCard, type PublicTrainingCardData } from "./public-training-card";
import { PublicTalentCvCard, type PublicTalentCvCardData } from "./public-talent-cv-card";
import { MarketCard, type MarketCardData } from "./market-ui";
import { ProjectCard, type ProjectCardData } from "./invest-ui";
import type { Highlights } from "@/lib/intelligence";

const copy = {
  fr: {
    kicker: "Ensemble pour un emploi durable",
    title: "Booster l'emploi en Afrique",
    text: "La banque de la connaissance et des opportunités. Construisez votre identité professionnelle, trouvez un emploi et développez votre entreprise.",
    account: "Créer mon compte",
    jobs: "Trouver un emploi",
    searchLabel: "Rechercher une offre",
    searchPlaceholder: "Métier, compétence, entreprise…",
    searchButton: "Rechercher",
    statsLabel: "NOÉ en chiffres",
    stats: ["Opportunités", "Emplois et stages", "Formations", "Concours et examens"],
    exploreLabel: "Explorer NOÉ",
    explore: [
      ["Opportunités", "#opportunites"],
      ["NOÉ JOBS", "#emplois-et-stages"],
      ["JOB ACADEMY", "#formations"],
      ["Concours", "#examens-concours"],
      ["En ligne", "#emplois-en-ligne"],
      ["Entreprises", "#entreprises"],
      ["Talents", "#talents"],
      ["Projets", "#projects"],
    ],
    opportunityKicker: "À saisir",
    opportunityTitle: "Opportunités",
    opportunityText: "Découvrez les opportunités vérifiées et publiées par les managers.",
    opportunityEmpty: "Aucune opportunité validée pour le moment. Revenez bientôt.",
    opportunityLink: "Découvrir l’opportunité",
    opportunitySeeAll: "Voir toutes les opportunités",
    validated: "Validée",
    employmentKicker: "Emplois et stages",
    employmentTitle: "NOÉ JOBS",
    employmentText: "Découvrez les offres d’emploi et de stage approuvées par nos managers.",
    employmentEmpty: "Aucun emploi ou stage validé pour le moment. Revenez bientôt.",
    employmentSeeAll: "Voir tous les emplois et stages",
    trainingKicker: "Se former",
    trainingTitle: "NOÉ JOB ACADEMY",
    trainingText: "Découvrez les formations approuvées par nos managers pour développer vos compétences et préparer votre insertion professionnelle.",
    trainingEmpty: "Aucune formation validée pour le moment. Revenez bientôt.",
    trainingSeeAll: "Voir toutes les formations",
    examConcoursKicker: "Se préparer",
    examConcoursTitle: "Examens et concours",
    examConcoursText: "Découvrez les examens et concours approuvés par nos managers.",
    examConcoursEmpty: "Aucun examen ou concours validé pour le moment. Revenez bientôt.",
    examConcoursSeeAll: "Voir tous les concours et examens",
    onlineEmploymentKicker: "NOÉ JOBS",
    onlineEmploymentTitle: "Emplois en ligne",
    onlineEmploymentText: "Découvrez les emplois en ligne approuvés par nos managers.",
    onlineEmploymentEmpty: "Aucun emploi en ligne validé pour le moment. Revenez bientôt.",
    onlineEmploymentSeeAll: "Voir tous les emplois en ligne",
    companyListingsKicker: "NOÉ BUSINESS",
    companyListingsTitle: "Entreprises",
    companyListingsText: "Découvrez les entreprises présentées et approuvées par nos managers.",
    companyListingsEmpty: "Aucune entreprise validée pour le moment. Revenez bientôt.",
    companyListingsSeeAll: "Voir toutes les entreprises",
    talentsKicker: "Nos Talents",
    talentsTitle: "NOÉ Talents",
    talentsText: "Construisez et valorisez votre identité professionnelle numérique. Votre portefeuille de compétences n’est visible par les recruteurs qu’avec votre autorisation.",
    talentsAccount: "Créer mon profil",
    talentsSeeAll: "Voir les portefeuilles",
    talentsResult: "Chaque membre possède un identifiant NOÉ et un portefeuille consultable par les recruteurs autorisés.",
    talentsEmpty: "Aucun CV validé pour le moment. Créez votre profil : les CV validés par nos managers apparaissent ici.",
    talentExperience: "Expérience",
    talentEducation: "Formation",
    talentProfile: "Profil professionnel",
    talentView: "Voir le CV",
    talentNoPhoto: "Photo non renseignée",
    talentsFeatures: [
      ["Inscription", "Téléphone, e-mail ou compte autorisé.", "/sign-up"],
      ["Profil professionnel", "Présentation, métier, ville et disponibilité.", "/candidat/profil#identite"],
      ["CV en PDF", "Téléchargez le CV mis en page depuis votre espace.", "/candidat/profil/cv"],
      ["CV généré", "Le CV professionnel se construit à partir du profil.", "/candidat/profil/cv"],
      ["Diplômes et attestations", "Ajoutez les titres et joignez les documents.", "/candidat/profil#diplomes"],
      ["Expériences", "Postes, stages et missions, du plus récent au plus ancien.", "/candidat/profil#experiences"],
      ["Compétences", "Techniques et comportementales, notées de 1 à 5.", "/candidat/profil#competences"],
      ["Portfolio", "Projets, réalisations et liens.", "/candidat/profil#portfolio"],
      ["Références", "Personnes qui peuvent confirmer le parcours.", "/candidat/profil#references"],
      ["Vérification", "Le compte et les documents restent soumis à validation.", "/candidat/profil#diplomes"],
      ["Identifiant NOÉ", "Un identifiant professionnel unique sur le tableau de bord.", "/candidat"],
      ["Tableau de bord", "Score du profil, parcours guidé et candidatures.", "/candidat"],
    ],
    projectsKicker: "Module",
    projectsTitle: "NOÉ Projects",
    projectsText: "Transformez une idée en projet économique structuré : problème, solution, marché, modèle et besoins.",
    projectsPublish: "Publier un projet",
    projectsSeeAll: "Structures d’accompagnement",
    projectsResult: "Le projet réunit une fiche claire, des partenaires recherchés et un accès aux structures qui accompagnent.",
    projectsFeatures: [
      ["Idée ou projet", "Publiez l’intention et le nom du projet.", "/sign-up"],
      ["Problème", "Décrivez le problème à résoudre.", "/sign-up"],
      ["Solution", "Présentez la solution proposée.", "/sign-up"],
      ["Marché cible", "Précisez à qui le projet s’adresse.", "/sign-up"],
      ["Business model", "Expliquez comment le projet crée de la valeur.", "/sign-up"],
      ["Besoins financiers", "Évaluez les moyens nécessaires.", "/sign-up"],
      ["Business plan", "Préparez le document de présentation du projet.", "/sign-up"],
      ["Partenaires techniques", "Recherchez les compétences pour construire.", "/entreprises"],
      ["Partenaires commerciaux", "Recherchez les relais pour atteindre le marché.", "/entreprises"],
      ["Maturité", "Suivez l’avancement de la structuration.", "/sign-up"],
      ["Incubation", "Repérez les programmes qui accueillent les projets.", "/modules"],
      ["Accompagnement", "Entrez en relation avec les structures d’appui.", "/entreprises"],
    ],
    marketsKicker: "Module",
    marketsTitle: "NOÉ MARKETS",
    marketsText: "Facilitez l’accès aux marchés et développez vos relations de sous-traitance : publiez vos besoins, répondez aux appels d’offres et suivez vos marchés.",
    marketsPublish: "Publier un marché",
    marketsBrowse: "Parcourir les marchés",
    marketsLatest: "Derniers marchés ouverts",
    marketsSeeAll: "Voir tous les marchés",
    marketsEmpty: "Aucun marché ouvert pour le moment. Publiez le premier.",
    marketsFeatures: [
      ["Appels d’offres", "Publiez un appel d’offres et recevez des propositions.", "/marches?type=appel_offres"],
      ["Demandes de cotation", "Comparez rapidement les prix de plusieurs prestataires.", "/marches?type=demande_cotation"],
      ["Commandes", "Publiez vos commandes et besoins d’achat.", "/marches?type=commande"],
      ["Fournisseurs", "Recherchez des fournisseurs fiables et évalués.", "/marches/prestataires?type=fournisseur"],
      ["Sous-traitants", "Trouvez des sous-traitants pour vos projets.", "/marches/prestataires?type=sous_traitant"],
      ["Cahiers des charges", "Consultez les cahiers des charges en détail.", "/marches"],
      ["Soumissions", "Déposez votre offre en ligne.", "/marches"],
      ["Gestion des réponses", "Comparez, étudiez et retenez les offres reçues.", "/marches/mon-espace#publications"],
      ["Suivi des marchés", "Suivez les marchés obtenus jusqu’à la livraison.", "/marches/mon-espace#obtenus"],
      ["Évaluation", "Évaluez les prestataires après chaque marché.", "/marches/mon-espace#evaluations"],
    ],
    investKicker: "Module",
    investTitle: "NOÉ INVEST",
    investText: "Facilitez la rencontre entre les porteurs de projets et les partenaires financiers : présentez vos besoins, identifiez des investisseurs et échangez en direct.",
    investNotice: "NOÉ INVEST est un espace de présentation et de mise en relation. NOÉ ne collecte aucun fonds, ne place aucun produit financier et ne fournit aucun conseil financier réglementé.",
    investPresent: "Présenter mon projet",
    investBrowse: "Voir les projets",
    investLatest: "Projets en recherche de partenaire",
    investSeeAll: "Voir tous les projets",
    investEmpty: "Aucun projet validé pour le moment. Présentez le premier.",
    investFeatures: [
      ["Projets à financer", "Consultez les projets en recherche de partenaires financiers.", "/invest"],
      ["Dossiers autorisés", "Le dossier complet est partagé après accord du porteur.", "/invest"],
      ["Besoins de financement", "Publiez votre besoin et présentez votre projet.", "/invest/publier"],
      ["Investisseurs potentiels", "Identifiez les investisseurs selon secteur et stade.", "/invest/investisseurs"],
      ["Mise en relation", "Envoyez ou recevez une demande de mise en relation.", "/invest"],
      ["Rencontres", "Organisez des rencontres professionnelles.", "/invest/mon-espace#rencontres"],
      ["Suivi des discussions", "Échangez et suivez l’avancement de chaque dossier.", "/invest/mon-espace#discussions"],
      ["Partenariats conclus", "Enregistrez et retrouvez vos partenariats.", "/invest/mon-espace#partenariats"],
    ],
    intelKicker: "Module",
    intelTitle: "NOÉ INTELLIGENCE",
    intelText: "Faites de NOÉ WORK BANK un outil d’intelligence économique et sociale : métiers recherchés, compétences en tension, secteurs porteurs et insertion professionnelle.",
    intelNotice: "Données agrégées et anonymisées : aucun nom, aucune donnée individuelle, et aucun groupe de moins de 5 personnes n’est affiché.",
    intelExplore: "Explorer les indicateurs",
    intelReports: "Rapports périodiques",
    intelLive: "Aperçu en direct",
    intelOffers: "offres ouvertes",
    intelOpenings: "postes à pourvoir",
    intelSectors: "secteurs actifs",
    intelTopJobs: "Métiers les plus demandés",
    intelTopSectors: "Secteurs les plus actifs",
    intelEmpty: "Les indicateurs apparaîtront dès les premières offres publiées.",
    intelFeatures: [
      ["Métiers recherchés", "Statistiques sur les métiers demandés par les employeurs et les candidats.", "/intelligence#metiers"],
      ["Compétences en tension", "Repérez les compétences très demandées et rares.", "/intelligence#tensions"],
      ["Offres et demandes", "Comparez l’offre et la demande d’emploi.", "/intelligence#offres-demandes"],
      ["Cartographie", "Visualisez les opportunités économiques par ville.", "/intelligence#cartographie"],
      ["Secteurs porteurs", "Identifiez les secteurs en croissance.", "/intelligence#secteurs"],
      ["Insertion professionnelle", "Suivez candidatures, entretiens et recrutements.", "/intelligence#insertion"],
      ["Projets entrepreneuriaux", "Statistiques sur les projets et les marchés.", "/intelligence#entrepreneuriat"],
      ["Rapports périodiques", "Rapports par pays et par secteur, imprimables et exportables.", "/intelligence/rapports"],
      ["Tableaux de bord", "Pilotage décisionnel pour les managers.", "/manager/intelligence"],
    ],
    motto: ["Formation", "Innovation", "Emplois", "Business"],
    pillarsKicker: "Disponible maintenant",
    pillarsTitle: "Quatre modules pour lancer",
    pillarCta: "Découvrir",
    pillars: [
      ["NOÉ TALENTS", "Le portefeuille de compétences : profil, CV, diplômes, expériences et identifiant professionnel.", "/talents"],
      ["NOÉ JOBS", "Les offres, les stages, les missions, la candidature en un clic et le suivi jusqu'au recrutement.", "/emplois"],
      ["NOÉ BUSINESS", "Le compte entreprise, la publication des besoins et la rencontre avec les talents.", "/entreprises"],
    ],
    pathKicker: "Parcours",
    pathTitle: "Deux parcours, une même plateforme",
    youngKicker: "Candidat",
    young: "Jeune diplômé",
    youngSteps: ["Inscription", "Profil et CV", "Recommandations", "Candidature", "Recrutement"],
    companyKicker: "Recruteur",
    company: "Entreprise",
    companySteps: ["Compte vérifié", "Publication", "Présélection", "Entretien", "Confirmation"],
    nextKicker: "Feuille de route",
    nextTitle: "La suite de la chaîne de valeur",
    modules: "Tous les modules",
    ctaTitle: "Votre identité professionnelle commence ici",
    ctaText: "Un compte pour le profil, le CV et les candidatures. Les entreprises publient leurs besoins sur la même plateforme.",
    next: [
      ["NOÉ PROJECTS", "Version 2", "Transformer une idée en projet structuré."],
      ["NOÉ MARKETS", "Version 2", "Appels d'offres, cotations et sous-traitance."],
      ["NOÉ JOB ACADEMY", "Version 2", "Formations, quiz et certificats vérifiables."],
      ["NOÉ INVEST", "Version 3", "Mise en relation uniquement, dans le cadre autorisé."],
      ["NOÉ INTELLIGENCE", "Version 3", "Indicateurs agrégés et anonymisés."],
    ],
  },
  en: {
    kicker: "Together for lasting employment",
    title: "Boost employment across Africa",
    text: "The bank of knowledge and opportunity. Build a professional identity, find work and grow a business.",
    account: "Create my account",
    jobs: "Find a job",
    searchLabel: "Search for an opening",
    searchPlaceholder: "Job, skill, company…",
    searchButton: "Search",
    statsLabel: "NOÉ in numbers",
    stats: ["Opportunities", "Jobs and internships", "Trainings", "Exams and contests"],
    exploreLabel: "Explore NOÉ",
    explore: [
      ["Opportunities", "#opportunites"],
      ["NOÉ JOBS", "#emplois-et-stages"],
      ["JOB ACADEMY", "#formations"],
      ["Contests", "#examens-concours"],
      ["Online", "#emplois-en-ligne"],
      ["Companies", "#entreprises"],
      ["Talents", "#talents"],
      ["Projects", "#projects"],
    ],
    opportunityKicker: "Explore",
    opportunityTitle: "Validated opportunities",
    opportunityText: "Discover opportunities reviewed and published by managers.",
    opportunityEmpty: "There are no validated opportunities yet. Check back soon.",
    opportunityLink: "Explore opportunity",
    opportunitySeeAll: "View all opportunities",
    validated: "Validated",
    employmentKicker: "Jobs and internships",
    employmentTitle: "NOÉ JOBS",
    employmentText: "Explore job and internship offers approved by our managers.",
    employmentEmpty: "There are no validated jobs or internships yet. Check back soon.",
    employmentSeeAll: "View all jobs and internships",
    trainingKicker: "Learn and grow",
    trainingTitle: "NOÉ JOB ACADEMY",
    trainingText: "Explore training courses approved by our managers to build your skills and prepare your entry into work.",
    trainingEmpty: "There are no validated training courses yet. Check back soon.",
    trainingSeeAll: "View all training",
    examConcoursKicker: "Get prepared",
    examConcoursTitle: "Validated exams and competitions",
    examConcoursText: "Explore exams and competitions approved by our managers.",
    examConcoursEmpty: "There are no validated exams or competitions yet. Check back soon.",
    examConcoursSeeAll: "View all exams and competitions",
    onlineEmploymentKicker: "NOÉ JOBS",
    onlineEmploymentTitle: "Validated online jobs",
    onlineEmploymentText: "Discover online job listings approved by our managers.",
    onlineEmploymentEmpty: "There are no validated online jobs yet. Check back soon.",
    onlineEmploymentSeeAll: "View all online jobs",
    companyListingsKicker: "NOÉ BUSINESS",
    companyListingsTitle: "Validated companies",
    companyListingsText: "Discover companies featured and approved by our managers.",
    companyListingsEmpty: "There are no validated companies yet. Check back soon.",
    companyListingsSeeAll: "View all companies",
    talentsKicker: "Our Talents",
    talentsTitle: "NOÉ Talents",
    talentsText: "Build and present your digital professional identity. Recruiters only see your skills portfolio when you allow it.",
    talentsAccount: "Create my profile",
    talentsSeeAll: "View portfolios",
    talentsResult: "Every member has a NOÉ identifier and a portfolio that authorized recruiters can consult.",
    talentsEmpty: "No approved CV yet. Create your profile: CVs approved by our managers appear here.",
    talentExperience: "Experience",
    talentEducation: "Education",
    talentProfile: "Professional profile",
    talentView: "View CV",
    talentNoPhoto: "No photo provided",
    talentsFeatures: [
      ["Sign up", "Phone, email or an authorized account.", "/sign-up"],
      ["Professional profile", "Introduction, field, city and availability.", "/candidat/profil#identite"],
      ["CV as PDF", "Download the formatted CV from your space.", "/candidat/profil/cv"],
      ["Generated CV", "The professional CV is built from the profile.", "/candidat/profil/cv"],
      ["Diplomas", "Add qualifications and attach the documents.", "/candidat/profil#diplomes"],
      ["Experience", "Jobs, internships and missions, newest first.", "/candidat/profil#experiences"],
      ["Skills", "Technical and interpersonal skills, rated from 1 to 5.", "/candidat/profil#competences"],
      ["Portfolio", "Projects, work and links.", "/candidat/profil#portfolio"],
      ["References", "People who can confirm the career path.", "/candidat/profil#references"],
      ["Verification", "The account and documents remain subject to review.", "/candidat/profil#diplomes"],
      ["NOÉ identifier", "A unique professional ID on the dashboard.", "/candidat"],
      ["Dashboard", "Profile score, guided path and applications.", "/candidat"],
    ],
    projectsKicker: "Module",
    projectsTitle: "NOÉ Projects",
    projectsText: "Turn an idea into a structured economic project: problem, solution, market, model and needs.",
    projectsPublish: "Publish a project",
    projectsSeeAll: "Support organisations",
    projectsResult: "The project brings together a clear brief, the partners being sought and access to organisations that support it.",
    projectsFeatures: [
      ["Idea or project", "Publish the intention and the project name.", "/sign-up"],
      ["Problem", "Describe the problem to solve.", "/sign-up"],
      ["Solution", "Present the proposed solution.", "/sign-up"],
      ["Target market", "State who the project is for.", "/sign-up"],
      ["Business model", "Explain how the project creates value.", "/sign-up"],
      ["Funding needs", "Estimate the resources required.", "/sign-up"],
      ["Business plan", "Prepare the document that presents the project.", "/sign-up"],
      ["Technical partners", "Look for the skills needed to build it.", "/entreprises"],
      ["Commercial partners", "Look for routes to the market.", "/entreprises"],
      ["Maturity", "Follow how far the project is structured.", "/sign-up"],
      ["Incubation", "Find programmes that host projects.", "/modules"],
      ["Support", "Connect with organisations that can help.", "/entreprises"],
    ],
    marketsKicker: "Module",
    marketsTitle: "NOÉ MARKETS",
    marketsText: "Open access to markets and grow subcontracting relationships: publish your needs, answer tenders and follow your contracts.",
    marketsPublish: "Publish a market",
    marketsBrowse: "Browse markets",
    marketsLatest: "Latest open markets",
    marketsSeeAll: "See all markets",
    marketsEmpty: "No open market yet. Publish the first one.",
    marketsFeatures: [
      ["Calls for tenders", "Publish a tender and receive proposals.", "/marches?type=appel_offres"],
      ["Quotation requests", "Quickly compare prices from several providers.", "/marches?type=demande_cotation"],
      ["Orders", "Publish your orders and purchasing needs.", "/marches?type=commande"],
      ["Suppliers", "Search for reliable, rated suppliers.", "/marches/prestataires?type=fournisseur"],
      ["Subcontractors", "Find subcontractors for your projects.", "/marches/prestataires?type=sous_traitant"],
      ["Specifications", "Read the full specifications.", "/marches"],
      ["Submissions", "Submit your offer online.", "/marches"],
      ["Managing responses", "Compare, review and select the offers received.", "/marches/mon-espace#publications"],
      ["Contract tracking", "Follow the markets you won through to delivery.", "/marches/mon-espace#obtenus"],
      ["Provider ratings", "Rate providers after each market.", "/marches/mon-espace#evaluations"],
    ],
    investKicker: "Module",
    investTitle: "NOÉ INVEST",
    investText: "Bring project owners and financial partners together: present your needs, identify investors and talk directly.",
    investNotice: "NOÉ INVEST is a showcase and introduction space. NOÉ does not collect funds, place financial products or provide regulated financial advice.",
    investPresent: "Present my project",
    investBrowse: "Browse projects",
    investLatest: "Projects looking for a partner",
    investSeeAll: "See all projects",
    investEmpty: "No validated project yet. Present the first one.",
    investFeatures: [
      ["Projects to fund", "Browse projects looking for financial partners.", "/invest"],
      ["Authorised files", "The full file is shared once the owner agrees.", "/invest"],
      ["Funding needs", "Publish your need and present your project.", "/invest/publier"],
      ["Potential investors", "Identify investors by sector and stage.", "/invest/investisseurs"],
      ["Introductions", "Send or receive an introduction request.", "/invest"],
      ["Meetings", "Organise professional meetings.", "/invest/mon-espace#rencontres"],
      ["Discussion tracking", "Talk and follow each file's progress.", "/invest/mon-espace#discussions"],
      ["Partnerships concluded", "Record and find your partnerships.", "/invest/mon-espace#partenariats"],
    ],
    intelKicker: "Module",
    intelTitle: "NOÉ INTELLIGENCE",
    intelText: "Turn NOÉ WORK BANK into a tool for economic and social intelligence: in-demand jobs, skills in tension, high-potential sectors and professional integration.",
    intelNotice: "Aggregated, anonymised data: no names, no individual data, and no group of fewer than 5 people is shown.",
    intelExplore: "Explore the indicators",
    intelReports: "Periodic reports",
    intelLive: "Live overview",
    intelOffers: "open offers",
    intelOpenings: "positions to fill",
    intelSectors: "active sectors",
    intelTopJobs: "Most in-demand jobs",
    intelTopSectors: "Most active sectors",
    intelEmpty: "Indicators will appear as soon as the first offers are published.",
    intelFeatures: [
      ["In-demand jobs", "Statistics on jobs sought by employers and candidates.", "/intelligence#metiers"],
      ["Skills in tension", "Spot skills that are in high demand and scarce.", "/intelligence#tensions"],
      ["Offers and demand", "Compare job supply and demand.", "/intelligence#offres-demandes"],
      ["Opportunity map", "See economic opportunities by city.", "/intelligence#cartographie"],
      ["High-potential sectors", "Identify growing sectors.", "/intelligence#secteurs"],
      ["Professional integration", "Follow applications, interviews and hires.", "/intelligence#insertion"],
      ["Entrepreneurial projects", "Statistics on projects and markets.", "/intelligence#entrepreneuriat"],
      ["Periodic reports", "Reports by country and sector, printable and exportable.", "/intelligence/rapports"],
      ["Decision dashboards", "Decision-making dashboard for managers.", "/manager/intelligence"],
    ],
    motto: ["Train", "Innovate", "Build", "Create jobs"],
    pillarsKicker: "Available now",
    pillarsTitle: "Three modules to launch",
    pillarCta: "Explore",
    pillars: [
      ["NOÉ TALENTS", "A skills portfolio: profile, CV, diplomas, experience and a professional ID.", "/talents"],
      ["NOÉ JOBS", "Jobs, internships, missions, one-click applications and hiring follow-up.", "/emplois"],
      ["NOÉ BUSINESS", "A company account, published needs and a meeting place with talent.", "/entreprises"],
    ],
    pathKicker: "Journeys",
    pathTitle: "Two journeys, one platform",
    youngKicker: "Candidate",
    young: "Graduate",
    youngSteps: ["Sign up", "Profile and CV", "Recommendations", "Application", "Hiring"],
    companyKicker: "Employer",
    company: "Company",
    companySteps: ["Verified account", "Publish", "Shortlist", "Interview", "Confirmation"],
    nextKicker: "Roadmap",
    nextTitle: "The rest of the value chain",
    modules: "All modules",
    ctaTitle: "Your professional identity starts here",
    ctaText: "One account for the profile, the CV and applications. Companies publish their needs on the same platform.",
    next: [
      ["NOÉ PROJECTS", "Version 2", "Turn an idea into a structured project."],
      ["NOÉ MARKETS", "Version 2", "Tenders, quotes and subcontracting."],
      ["NOÉ JOB ACADEMY", "Version 2", "Courses, quizzes and verifiable certificates."],
      ["NOÉ INVEST", "Version 3", "Introductions only, within the authorized scope."],
      ["NOÉ INTELLIGENCE", "Version 3", "Aggregated and anonymized indicators."],
    ],
  },
} as const;

type HomeOpportunity = {
  id: string;
  title: string;
  description: string;
  validFrom: Date;
  validUntil: Date;
  location: string | null;
  imageUrl?: string | null;
};

export function HomeView({
  locale,
  opportunities = [],
  employmentPosts = [],
  formations = [],
  examsConcours = [],
  onlineEmploymentPosts = [],
  companyListings = [],
  talents = [],
  markets = [],
  investProjects = [],
  intelligence = [],
  managerControls = false,
  canViewTalentCv = false,
}: {
  locale: "fr" | "en";
  jobs?: React.ReactNode;
  opportunities?: HomeOpportunity[];
  employmentPosts?: EmploymentPostCardData[];
  formations?: PublicTrainingCardData[];
  examsConcours?: PublicExamConcoursCardData[];
  onlineEmploymentPosts?: PublicOnlineEmploymentCardData[];
  companyListings?: PublicManagerCompanyCardData[];
  talents?: PublicTalentCvCardData[];
  markets?: MarketCardData[];
  investProjects?: ProjectCardData[];
  intelligence?: Highlights[];
  managerControls?: boolean;
  /** « Voir le CV » est réservé aux membres connectés qui ne sont pas candidats. */
  canViewTalentCv?: boolean;
}) {
  const t = copy[locale];
  const recentOpportunities = opportunities.slice(0, 6);
  const recentEmploymentPosts = employmentPosts.slice(0, 6);
  const recentFormations = formations.slice(0, 4);
  const recentExamsConcours = examsConcours.slice(0, 4);
  const recentOnlineEmploymentPosts = onlineEmploymentPosts.slice(0, 4);
  const recentCompanyListings = companyListings.slice(0, 4);
  const recentTalents = talents.slice(0, 4);
  const heroStats = ([
    [t.stats[0], opportunities.length],
    [t.stats[1], employmentPosts.length + onlineEmploymentPosts.length],
    [t.stats[2], formations.length],
    [t.stats[3], examsConcours.length],
  ] as const).filter(([, value]) => value > 0);
  return (
    <div
      className="flex min-h-full flex-col bg-paper"
      style={{
        background:
          "radial-gradient(ellipse at 7% 36%, rgb(20 138 60 / 7%), transparent 26rem), radial-gradient(ellipse at 92% 61%, rgb(26 142 200 / 8%), transparent 28rem), linear-gradient(180deg, #f8fafc 0%, #fff 48%, #f1f7f4 100%)",
      }}
    >
      <SiteHeader locale={locale} overlay />
      <section className="hero">
        <div className="hero-photo">
          <Image
            src="/brand/siege.jpg"
            alt={locale === "fr" ? "Siège NOÉ WORK BANK" : "NOÉ WORK BANK headquarters"}
            fill
            priority
            className="object-cover object-[center_40%]"
            sizes="100vw"
          />
        </div>
        <div className="hero-veil" />
        <div className="hero-copy">
          <p className="hero-kicker hero-in" style={{ animationDelay: "0.2s" }}>
            <span aria-hidden="true" className="hero-kicker-dot" />
            {t.kicker}
          </p>
          <h1 className="display hero-title">
            {t.title.split(" ").map((word, index) => (
              <span key={`${word}-${index}`} className="hero-word" style={{ animationDelay: `${0.48 + index * 0.12}s` }}>
                {word}{" "}
              </span>
            ))}
          </h1>
          <span className="hero-rule" />
          <p className="hero-in mt-5 max-w-xl text-lg leading-8 text-white/85" style={{ animationDelay: "1.05s" }}>
            {t.text}
          </p>
          <form action="/emplois" method="get" role="search" className="hero-search hero-in" style={{ animationDelay: "1.15s" }}>
            <label htmlFor="hero-q" className="sr-only">
              {t.searchLabel}
            </label>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="hero-search-icon">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input id="hero-q" name="q" type="search" autoComplete="off" placeholder={t.searchPlaceholder} />
            <button type="submit" aria-label={t.searchButton} className="btn btn-gold hero-search-btn">
              <span className="hero-search-text">{t.searchButton}</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="hero-search-arrow">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
          <div className="hero-actions">
            <Link className="btn btn-white hero-in" href="/sign-up" style={{ animationDelay: "1.28s" }}>
              {t.account}
            </Link>
            <Link className="hero-link hero-in" href="/emplois" style={{ animationDelay: "1.4s" }}>
              {t.jobs}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
          {heroStats.length > 0 ? (
            <dl className="hero-stats hero-in" aria-label={t.statsLabel} style={{ animationDelay: "1.55s" }}>
              {heroStats.map(([label, value]) => (
                <div key={label} className="hero-stat">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>
      <section className="motto" aria-label={t.exploreLabel}>
        <ol className="motto-list">
          {t.explore.map(([label, href], index) => (
            <li key={href} className="motto-item hero-in" style={{ animationDelay: `${1.45 + index * 0.05}s` }}>
              <a href={href} className="motto-link">
                <span className="motto-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="motto-word">{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>
      <section
        id="opportunites"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 8% 12%, rgb(20 138 60 / 10%), transparent 26rem), linear-gradient(145deg, #f2faf4 0%, #e9f5ed 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.opportunityKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.opportunityTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.opportunityText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {opportunities.length > 0 ? <span className="chip">{opportunities.length}</span> : null}
              <Link
                href="/opportunites"
                className="group/all inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.opportunitySeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/all:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentOpportunities.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {recentOpportunities.map((opportunity, index) => (
                <Link
                  key={opportunity.id}
                  href={`/opportunites/${opportunity.id}`}
                  aria-label={`${t.opportunityLink} : ${opportunity.title}`}
                  className={`card group min-w-0 flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue ${
                    index > 3 ? "hidden xl:flex" : index > 1 ? "hidden sm:flex" : "flex"
                  }`}
                >
                  {opportunity.imageUrl ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-green/10 sm:aspect-[16/9]">
                      <Image
                        src={opportunity.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 22rem, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-leaf shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5">
                          <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {t.validated}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-green/5 px-4 py-3 sm:px-5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-leaf shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5">
                          <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {t.validated}
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-white text-green">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z" />
                        </svg>
                      </span>
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <h3 className="line-clamp-2 break-words text-lg font-bold leading-snug text-navy transition group-hover:text-blue sm:text-xl">
                      {opportunity.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink/65">{opportunity.description}</p>

                    <div className="mt-4 grid gap-2 border-t border-line pt-3 text-xs text-ink/65 sm:mt-5 sm:pt-4">
                      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        <span className="font-semibold text-navy">{locale === "fr" ? "Période :" : "Period:"}</span>
                        <time dateTime={opportunity.validFrom.toISOString().slice(0, 10)}>{formatDate(opportunity.validFrom)}</time>
                        <span aria-hidden="true">–</span>
                        <time dateTime={opportunity.validUntil.toISOString().slice(0, 10)}>{formatDate(opportunity.validUntil)}</time>
                      </p>
                      {opportunity.location ? (
                        <p className="flex items-start gap-1.5">
                          <span className="shrink-0 font-semibold text-navy">{locale === "fr" ? "Lieu :" : "Location:"}</span>
                          <span className="min-w-0 break-words">{opportunity.location}</span>
                        </p>
                      ) : null}
                    </div>

                    <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-bold text-blue sm:pt-5">
                      {t.opportunityLink}
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 transition-transform group-hover:translate-x-1">
                        <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-green/10 text-green">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.opportunityEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/opportunites"
              className="group/all inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.opportunitySeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/all:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="emplois-et-stages"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 92% 18%, rgb(26 142 200 / 10%), transparent 28rem), linear-gradient(150deg, #f5f9ff 0%, #eaf2fc 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.employmentKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.employmentTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.employmentText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {employmentPosts.length > 0 ? <span className="chip">{employmentPosts.length}</span> : null}
              <Link
                href="/emplois-et-stages"
                className="group/jobs inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.employmentSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/jobs:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentEmploymentPosts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {recentEmploymentPosts.map((post, index) => (
                <div
                  key={post.id}
                  className={index > 3 ? "hidden xl:block" : index > 1 ? "hidden sm:block" : undefined}
                >
                  <EmploymentPostCard post={post} compact />
                </div>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-blue/10 text-blue">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6 17V7l6-3 6 3v10M9 10h.01M15 10h.01M9 13h.01M15 13h.01M10 17v-2h4v2" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.employmentEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/emplois-et-stages"
              className="group/jobs inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.employmentSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/jobs:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>



      <section
        id="formations"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 10% 12%, rgb(227 155 26 / 12%), transparent 26rem), linear-gradient(140deg, #fffaf0 0%, #f8efd9 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.trainingKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.trainingTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.trainingText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {formations.length > 0 ? <span className="chip">{formations.length}</span> : null}
              <Link
                href="/formations"
                className="group/train inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.trainingSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/train:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentFormations.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {recentFormations.map((training, index) => (
                <div key={training.id} className={index > 1 ? "hidden h-full sm:block" : "h-full"}>
                  <PublicTrainingCard training={training} />
                </div>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-gold/15 text-[#82570d]">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.trainingEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/formations"
              className="group/train inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.trainingSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/train:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="examens-concours"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 90% 14%, rgb(102 88 190 / 10%), transparent 28rem), linear-gradient(145deg, #f7f6ff 0%, #eeedfb 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.examConcoursKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.examConcoursTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.examConcoursText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {examsConcours.length > 0 ? <span className="chip">{examsConcours.length}</span> : null}
              <Link
                href="/concours-examens"
                className="group/exam inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.examConcoursSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/exam:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentExamsConcours.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {recentExamsConcours.map((item, index) => (
                <div key={item.id} className={index > 1 ? "hidden h-full sm:block" : "h-full"}>
                  <PublicExamConcoursCard item={item} managerControls={managerControls} />
                </div>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#6658be]/10 text-[#4c3f96]">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 3.75h7l4 4V20a.75.75 0 0 1-.75.75h-9.5A.75.75 0 0 1 7 20V3.75Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 4v4h4M9.5 13h5m-5 3h5" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.examConcoursEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/concours-examens"
              className="group/exam inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.examConcoursSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/exam:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="emplois-en-ligne"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 9% 12%, rgb(26 142 200 / 10%), transparent 26rem), linear-gradient(145deg, #effbfa 0%, #e3f5f2 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.onlineEmploymentKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.onlineEmploymentTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.onlineEmploymentText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {onlineEmploymentPosts.length > 0 ? <span className="chip">{onlineEmploymentPosts.length}</span> : null}
              <Link
                href="/emploi-en-ligne"
                className="group/online inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.onlineEmploymentSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/online:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentOnlineEmploymentPosts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {recentOnlineEmploymentPosts.map((post, index) => (
                <div key={post.id} className={index > 1 ? "hidden h-full sm:block" : "h-full"}>
                  <PublicOnlineEmploymentCard post={post} managerControls={managerControls} />
                </div>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-blue/10 text-blue">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6 17V7l6-3 6 3v13M9 10h.01M15 10h.01M9 13h.01M15 13h.01M10 17v-2h4v2" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.onlineEmploymentEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/emploi-en-ligne"
              className="group/online inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.onlineEmploymentSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/online:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="entreprises"
        className="relative isolate overflow-hidden px-4 py-14 text-white sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 82% 18%, rgb(26 142 200 / 48%), transparent 32rem), radial-gradient(ellipse at 10% 100%, rgb(20 138 60 / 40%), transparent 34rem), linear-gradient(128deg, #062957 0%, #0b427d 53%, #084d37 100%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 -top-72 z-0 size-[42rem] rounded-full border border-white/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-64 z-0 size-[38rem] rounded-full border border-white/5"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-80 left-[12%] z-0 size-[38rem] rounded-full border border-white/10"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">{t.companyListingsKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-white sm:text-4xl">{t.companyListingsTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-white/75">{t.companyListingsText}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-3 self-end sm:self-start">
              {companyListings.length > 0 ? (
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-white">{companyListings.length}</span>
              ) : null}
              <Link
                href="/entreprises"
                className="group/company inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-white transition hover:border-gold/70 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                {t.companyListingsSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/company:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {recentCompanyListings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {recentCompanyListings.map((company, index) => (
                <div key={company.id} className={index > 1 ? "hidden h-full sm:block" : "h-full"}>
                  <PublicManagerCompanyCard company={company} managerControls={managerControls} />
                </div>
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-green/10 text-green">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6 17V7l6-3 6 3v13M9 10h.01M15 10h.01M9 13h.01M15 13h.01M10 17v-2h4v2" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.companyListingsEmpty}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end sm:mt-8">
            <Link
              href="/entreprises"
              className="group/company inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-white transition hover:border-gold/70 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {t.companyListingsSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/company:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="talents"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 12% 0%, rgb(20 138 60 / 12%), transparent 24rem), linear-gradient(160deg, #f4fbf6 0%, #e7f3ea 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.talentsKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.talentsTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.talentsText}</p>
            </div>
            <Link
              href="/talents"
              className="group/talent inline-flex shrink-0 items-center gap-2 self-end border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue sm:self-start"
            >
              {t.talentsSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/talent:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          {recentTalents.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
              {recentTalents.map((talent) => (
                <PublicTalentCvCard
                  key={talent.id}
                  talent={talent}
                  canView={canViewTalentCv}
                  labels={{
                    experience: t.talentExperience,
                    education: t.talentEducation,
                    profile: t.talentProfile,
                    view: t.talentView,
                    noPhoto: t.talentNoPhoto,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center px-5 py-10 text-center sm:py-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-green/10 text-green">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
                </svg>
              </span>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">{t.talentsEmpty}</p>
              <Link href="/sign-up" className="btn btn-gold mt-5">
                {t.talentsAccount}
              </Link>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-2xl text-sm leading-6 text-ink/70">{t.talentsResult}</p>
            <Link
              href="/talents"
              className="group/talent inline-flex shrink-0 items-center gap-2 self-end border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.talentsSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/talent:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="projects"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 88% 8%, rgb(227 155 26 / 16%), transparent 24rem), linear-gradient(165deg, #fffaf3 0%, #f6efe2 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-[#82570d] uppercase">{t.projectsKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.projectsTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">{t.projectsText}</p>
            </div>
            <Link
              href="/sign-up"
              className="group/project inline-flex shrink-0 items-center gap-2 self-end border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue sm:self-start"
            >
              {t.projectsPublish}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/project:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {t.projectsFeatures.map(([title, text, href], index) => (
              <li key={title}>
                <Link
                  href={href}
                  className="card group flex h-full min-w-0 gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:p-5"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold/20 text-xs font-bold text-[#82570d]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-navy transition group-hover:text-blue">{title}</span>
                    <span className="mt-1 block text-sm leading-5 text-ink/65">{text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-2xl text-sm leading-6 text-ink/70">{t.projectsResult}</p>
            <Link
              href="/entreprises"
              className="group/project inline-flex shrink-0 items-center gap-2 self-end border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
            >
              {t.projectsSeeAll}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/project:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="marches"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 12% 0%, rgb(20 138 60 / 35%), transparent 26rem), radial-gradient(ellipse at 95% 90%, rgb(227 155 26 / 18%), transparent 24rem), linear-gradient(160deg, #08356f 0%, #062a58 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">{t.marketsKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-white sm:text-4xl">{t.marketsTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base sm:leading-7">{t.marketsText}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-gold" href="/marches/publier">
                {t.marketsPublish}
              </Link>
              <Link className="btn btn-white" href="/marches">
                {t.marketsBrowse}
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5">
            {t.marketsFeatures.map(([title, text, href], index) => (
              <li key={title}>
                <Link
                  href={href}
                  className="market-feature group flex h-full min-w-0 flex-col gap-1.5 rounded-2xl border border-white/12 bg-white/[0.06] p-3.5 transition hover:-translate-y-0.5 hover:border-gold/60 hover:bg-white/[0.11] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:p-4"
                >
                  <span className="text-[11px] font-bold tracking-[0.14em] text-gold">{String(index + 1).padStart(2, "0")}</span>
                  <span className="market-feature-title text-[0.95rem] leading-snug font-bold">{title}</span>
                  <span className="market-feature-text text-xs leading-5">{text}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-lg font-bold text-white sm:text-xl">{t.marketsLatest}</h3>
              <Link
                href="/marches"
                className="market-more group/market inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide transition hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                {t.marketsSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/market:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            {markets.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {markets.slice(0, 3).map((market) => (
                  <MarketCard key={market.id} market={market} />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-8 text-center text-sm text-white/75">
                {t.marketsEmpty}
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        id="invest"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 90% 0%, rgb(20 138 60 / 14%), transparent 24rem), radial-gradient(ellipse at 5% 100%, rgb(227 155 26 / 14%), transparent 22rem), linear-gradient(180deg, #f1f7f4 0%, #fff 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.investKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.investTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-ink/70 sm:text-base sm:leading-7">{t.investText}</p>
              <p
                role="note"
                className="mt-5 flex gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-3.5 text-xs leading-5 text-[#5f4108] sm:text-[13px]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </svg>
                {t.investNotice}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link className="btn btn-green" href="/invest/publier">
                  {t.investPresent}
                </Link>
                <Link className="btn btn-ghost" href="/invest">
                  {t.investBrowse}
                </Link>
              </div>
            </div>

            <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {t.investFeatures.map(([title, text, href], index) => (
                <li key={title}>
                  <Link
                    href={href}
                    className="card group flex h-full min-w-0 gap-3 p-3.5 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-green/10 text-xs font-bold text-leaf">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.95rem] leading-snug font-bold text-navy transition group-hover:text-blue">{title}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-ink/65">{text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-lg font-bold text-navy sm:text-xl">{t.investLatest}</h3>
              <Link
                href="/invest"
                className="group/invest inline-flex items-center gap-2 border-b border-transparent py-0.5 text-[13px] font-medium tracking-wide text-blue transition hover:border-navy/40 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                {t.investSeeAll}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover/invest:translate-x-1">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            {investProjects.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {investProjects.slice(0, 3).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <p className="card px-5 py-8 text-center text-sm text-ink/65">{t.investEmpty}</p>
            )}
          </div>
        </div>
      </section>

      <section
        id="intelligence"
        className="px-4 py-14 sm:px-8 sm:py-18"
        style={{
          background:
            "radial-gradient(ellipse at 8% 0%, rgb(8 53 111 / 9%), transparent 24rem), radial-gradient(ellipse at 95% 100%, rgb(20 138 60 / 11%), transparent 22rem), linear-gradient(180deg, #fff 0%, #f1f5fa 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">{t.intelKicker}</p>
              <h2 className="display mt-2 text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.intelTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-ink/70 sm:text-base sm:leading-7">{t.intelText}</p>
              <p
                role="note"
                className="mt-5 flex gap-3 rounded-2xl border border-blue/25 bg-blue/[0.06] p-3.5 text-xs leading-5 text-navy/85 sm:text-[13px]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0 text-blue">
                  <path d="M12 3 5 6v5c0 4.4 2.9 8.2 7 10 4.1-1.8 7-5.6 7-10V6z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                {t.intelNotice}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link className="btn btn-green" href="/intelligence">
                  {t.intelExplore}
                </Link>
                <Link className="btn btn-ghost" href="/intelligence/rapports">
                  {t.intelReports}
                </Link>
              </div>
            </div>

            <ol className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 xl:grid-cols-3">
              {t.intelFeatures.map(([title, text, href], index) => (
                <li key={title}>
                  <Link
                    href={href}
                    className="card group flex h-full min-w-0 flex-col gap-1.5 p-3.5 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <span className="text-[11px] font-bold tracking-[0.14em] text-green">{String(index + 1).padStart(2, "0")}</span>
                    <span className="text-[0.95rem] leading-snug font-bold text-navy transition group-hover:text-blue">{title}</span>
                    <span className="text-xs leading-5 text-ink/65">{text}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10">
            <h3 className="mb-4 text-lg font-bold text-navy sm:text-xl">{t.intelLive}</h3>
            {intelligence.length > 0 ? (
              <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
                <dl className="card grid grid-cols-3 gap-3 p-4 sm:p-5">
                  {[
                    [intelligence[0].offers, t.intelOffers],
                    [intelligence[0].openings, t.intelOpenings],
                    [intelligence[0].sectors, t.intelSectors],
                  ].map(([value, label]) => (
                    <div key={label} className="min-w-0">
                      <dd className="display text-3xl leading-none text-navy">{value}</dd>
                      <dt className="mt-1 text-xs leading-4 text-ink/60">{label}</dt>
                    </div>
                  ))}
                </dl>
                {[
                  [t.intelTopJobs, intelligence[0].topJobs],
                  [t.intelTopSectors, intelligence[0].topSectors],
                ].map(([label, items]) => (
                  <div key={label as string} className="card min-w-0 p-4 sm:p-5">
                    <p className="text-xs font-bold tracking-wide text-navy/70 uppercase">{label as string}</p>
                    <ol className="mt-2 grid gap-1.5 text-sm text-navy">
                      {(items as string[]).map((item, index) => (
                        <li key={item} className="flex gap-2">
                          <span className="font-bold text-green">{index + 1}.</span>
                          <span className="min-w-0 break-words">{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            ) : (
              <p className="card px-5 py-8 text-center text-sm text-ink/65">{t.intelEmpty}</p>
            )}
          </div>
        </div>
      </section>






      <section
        className="px-4 py-16 sm:px-8"
        style={{
          background:
            "radial-gradient(ellipse at 90% 50%, rgb(227 155 26 / 15%), transparent 30rem), linear-gradient(135deg, #fff9ee 0%, #f4efe5 100%)",
        }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 rounded-[1.75rem] bg-navy px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">{t.kicker}</p>
            <h2 className="display mt-2 text-3xl sm:text-4xl">{t.ctaTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">{t.ctaText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-gold" href="/sign-up">
              {t.account}
            </Link>
            <Link className="btn btn-white" href="/emplois">
              {t.jobs}
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter locale={locale} />
    </div>
  );
}
