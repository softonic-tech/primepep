import {Buscador} from '../Controles';
import { useState, useEffect } from 'react';
import { ChevronDown, HelpCircle, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/context/LanguageContext';

interface FAQCategory {
  id: string;
  name: string;
  slug: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category_id: string;
}

export default function FAQ() {
  const { t } = useLanguage();
  const [categories, setCategories] = useState<FAQCategory[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFAQ();
  }, []);

  const loadFAQ = async () => {
    if (!import.meta.env.VITE_API_URL) {
      setFaqs([["¿Para qué se utiliza este catálogo?", "Para consultar las presentaciones de productos de investigación. En la demostración no se procesan pedidos."],["¿Dónde se guardan mis favoritos?", "En este navegador. Pulsa el corazón de una ficha para guardar o quitar un producto."],["¿Cómo descargo una lista?", "Elige una presentación, añade el producto a la cesta y pulsa Descargar lista para obtener el archivo CSV."],["¿Qué significa mg?", "Indica la masa del contenido en miligramos. No es una dosis."]].map(([question,answer],i)=>({question,answer,id:String(i),category_id:"catalogo"})));
      setLoading(false);return;
    }
    try {
      const { data: cats } = await supabase
        .from('faq_categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      const { data: items } = await supabase
        .from('faq_items')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      setCategories(cats || []);
      setFaqs(items || []);
    } catch (error) {
      console.error('Error loading FAQ:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFAQs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category_id === activeCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleItem = (id: string) => {
    setOpenItem(openItem === id ? null : id);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12" >
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-3 mb-10">
            <Skeleton className="h-10 w-32 rounded-full mx-auto" />
            <Skeleton className="h-12 w-72 rounded-lg mx-auto" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
          {/* Accordion items */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="p-5 rounded-xl papel border borde flex items-center justify-between gap-4"
            >
              <Skeleton className="h-5 w-3/4 rounded" />
              <Skeleton className="h-5 w-5 rounded shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" >
      

      

      <main className="relative z-10 pt-8 pb-12">
        <div className="max-w-4xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">{t('faq.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tinta mb-4">
              {t('faq.titleBefore')}
              <span className="gradient-text">{t('faq.titleHighlight')}</span>
            </h1>
            <p className="suave max-w-xl mx-auto">{t('faq.subtitle')}</p>
          </div>

          {/* Search */}
          <div className="relative mb-8">
            <Buscador valor={searchQuery} cambiar={setSearchQuery} texto={t('faq.searchPlaceholder')}/>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-full text-sm transition-colors ${
                activeCategory === 'all'
                  ? 'accion tinta'
                  : 'papel suave '
              }`}
            >
              {t('faq.categoryAll')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  activeCategory === cat.id
                    ? 'accion tinta'
                    : 'papel suave '
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {filteredFAQs.length === 0 ? (
              <div className="text-center py-12">
                <HelpCircle className="w-16 h-16 mx-auto text-[rgba(244,246,250,0.2)] mb-4" />
                <p className="suave">{t('faq.emptyState')}</p>
              </div>
            ) : (
              filteredFAQs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-xl papel border borde overflow-hidden"
                >
                  <button
                    aria-expanded={openItem===faq.id} onClick={() => toggleItem(faq.id)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="font-medium tinta pr-4">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 acento flex-shrink-0 transition-transform ${
                        openItem === faq.id ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openItem === faq.id && (
                    <div className="px-5 pb-5">
                      <div className="pt-2 border-t borde">
                        <p className="suave pt-4 leading-relaxed">{faq.answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Contact CTA */}
          <div className="mt-12 p-8 rounded-2xl seda border borde text-center">
            <MessageCircle className="w-12 h-12 mx-auto acento mb-4" />
            <h3 className="text-xl font-semibold tinta mb-2">{t('faq.ctaHeading')}</h3>
            <p className="suave mb-6">{t('faq.ctaDescription')}</p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl accion tinta font-semibold  transition-colors"
            >
              {t('faq.ctaButton')}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
