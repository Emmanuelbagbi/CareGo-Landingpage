import { BrowserRouter, Route, Routes } from 'react-router-dom';
import {
  AboutPage,
  CareersPage,
  ConsultingCompanyPage,
  ContactPage,
  HomePage,
  IndustriesPage,
  InsightsPage,
  PhilosophyPage,
  PrivacyPolicyPage,
  ServicesPage,
  SuccessStoryPage,
  TeamPage,
  TermsConditionsPage,
  TestimonialsPage,
} from './pages/StaticPages';
import { IndustryDetailPage, ServiceDetailPage } from './pages/DynamicPages';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/consulting-company" element={<ConsultingCompanyPage />} />

        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />

        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/industries/:slug" element={<IndustryDetailPage />} />

        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/careers" element={<CareersPage />} />
        <Route path="/about/our-philosophy" element={<PhilosophyPage />} />
        <Route path="/about/team" element={<TeamPage />} />

        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/testimonials" element={<TestimonialsPage />} />
        <Route path="/success-story" element={<SuccessStoryPage />} />
        <Route path="/contact-us" element={<ContactPage />} />

        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-conditions" element={<TermsConditionsPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
