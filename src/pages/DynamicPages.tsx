import { useParams } from 'react-router-dom';
import { ProvaraPage } from '../components/ProvaraPage';
import { PAGE_LOADERS } from '../routes/pageRegistry';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage() {
  const { slug = '' } = useParams();
  const key = `services__${slug}`;
  if (!PAGE_LOADERS[key]) {
    return <NotFoundPage />;
  }
  return <ProvaraPage slug={key} />;
}

export function IndustryDetailPage() {
  const { slug = '' } = useParams();
  const key = `industries__${slug}`;
  if (!PAGE_LOADERS[key]) {
    return <NotFoundPage />;
  }
  return <ProvaraPage slug={key} />;
}
