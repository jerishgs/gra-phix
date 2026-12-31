-- Starting content for the page-block CMS. Copy comes from the redesign brief and the site that
-- was live before it. Nothing is overwritten: existing rows are left exactly as they are.

-- Services and articles, only for a new, empty database.
insert into public.services (slug, title, sort_order, summary, intro, sections, published)
select slug, title, sort_order, summary, intro, sections::jsonb, true from (values
  ('graphic-design', 'Graphic Design', 1, 'Clear, confident visuals for print and digital.', 'Posters, brochures, presentations, packaging and campaign visuals, designed with a strong hierarchy and a point of view.', '[{"heading": "Design capabilities", "items": ["Print collateral", "Digital campaign visuals", "Presentations", "Packaging and labels", "Editorial layouts"]}]'),
  ('social-media-management', 'Social Media Management', 2, 'Content and community management that stays on-brand.', 'We plan, create and publish content, and manage day-to-day activity across the platforms your audience uses.', '[{"heading": "Platforms", "items": ["Instagram", "Facebook", "LinkedIn", "YouTube", "X"]}, {"heading": "Content creation", "items": ["Monthly content calendars", "Static and short-form video design", "Captions and hashtag strategy"]}, {"heading": "Campaign strategy", "items": ["Goal-based planning", "Audience research", "Monthly reporting and review"]}]'),
  ('ppc-advertising', 'PPC Advertising', 3, 'Paid campaigns managed for measurable results.', 'Search and social advertising set up, managed and optimised against the outcomes that matter to your business.', '[{"heading": "Advertising platforms", "items": ["Google Ads", "Meta Ads", "LinkedIn Ads", "YouTube Ads"]}, {"heading": "Campaign management", "items": ["Account structure", "Keyword and audience research", "Ad copy and creative testing"]}, {"heading": "Conversion optimisation", "items": ["Landing page review", "Tracking setup", "Budget reallocation based on data"]}]'),
  ('branding', 'Branding', 4, 'Identities that are distinctive and easy to apply.', 'Brand strategy, identity systems and guidelines that give your business a consistent, recognisable presence.', '[{"heading": "Brand identity", "items": ["Positioning and tone of voice", "Colour and typography systems", "Logo design"]}, {"heading": "Brand guidelines", "items": ["Usage rules for logo and colour", "Templates for everyday use", "A shared reference for your team"]}, {"heading": "Branding process", "items": ["Discover", "Strategise", "Design", "Deliver and support"]}]'),
  ('seo', 'SEO', 5, 'Search visibility built on technical health and useful content.', 'Technical, on-page, off-page and local SEO, with a content plan that answers what your customers are searching for.', '[{"heading": "Technical SEO", "items": ["Crawlability and indexing", "Site speed and Core Web Vitals", "Structured data", "Redirects and canonicals"]}, {"heading": "On-page and off-page SEO", "items": ["Titles, descriptions and headings", "Internal linking", "Quality link building"]}, {"heading": "Local SEO and content", "items": ["Google Business Profile", "Local landing pages", "Editorial content strategy"]}]'),
  ('website-development', 'Website Development', 6, 'Fast, accessible websites built to be found and to convert.', 'Business sites, corporate sites, e-commerce stores and custom web applications, built with modern, maintainable technology.', '[{"heading": "What we build", "items": ["Business websites", "Corporate websites", "E-commerce websites", "Custom web applications"]}, {"heading": "Technologies", "items": ["Next.js and React", "TypeScript", "Tailwind CSS", "Responsive, accessible front ends"]}]')
) as seed (slug, title, sort_order, summary, intro, sections)
where not exists (select 1 from public.services);

insert into public.posts (slug, title, category, excerpt, published_at, body, published)
select slug, title, category, excerpt, published_at::date, body, true from (values
  ('what-makes-a-brand-recognisable', 'What makes a brand recognisable at a glance', 'Branding', 'Recognition comes from a few repeated choices, applied consistently. Here is where to start.', '2026-11-18', 'A recognisable brand is rarely the result of one clever logo. It comes from a small set of choices, such as a colour, a typeface, a way of cropping photos and a tone of voice, repeated every time the business shows up.

Start by deciding on two or three non-negotiables: one primary colour, one headline typeface and a simple rule for imagery. Write them down. Everything else can flex around them.

Consistency matters more than perfection. A simple system applied everywhere beats an elaborate one applied inconsistently.'),
  ('a-practical-seo-checklist', 'A practical SEO checklist for a small business website', 'SEO', 'Five things to check before spending money on content or links.', '2026-11-04', 'Before writing more content, make sure search engines can reach and understand the pages you already have. Check that each important page is indexable, has a unique title and description, and appears in your sitemap.

Next, check speed on a phone. Slow pages lose visitors before they read anything. Compress images, avoid loading unused scripts and use modern formats where you can.

Finally, make sure every service or product has its own page with a clear heading, and link to it from related pages. Internal links help both visitors and search engines.')
) as seed (slug, title, category, excerpt, published_at, body)
where not exists (select 1 from public.posts);

-- Capabilities listed on the Services page.
update public.services s set capabilities = seed.items::jsonb from (values
  ('graphic-design', '[{"title": "Social media creatives"}, {"title": "Advertising creatives"}, {"title": "Brochures"}, {"title": "Corporate presentations"}, {"title": "Packaging"}, {"title": "Marketing materials"}]'),
  ('social-media-management', '[{"title": "Social strategy"}, {"title": "Content planning"}, {"title": "Creative production"}, {"title": "Community management"}, {"title": "Campaign management"}, {"title": "Performance reporting"}]'),
  ('ppc-advertising', '[{"title": "Google Ads"}, {"title": "Meta Ads"}, {"title": "Campaign strategy"}, {"title": "Audience targeting"}, {"title": "Conversion tracking"}, {"title": "Performance optimisation"}]'),
  ('branding', '[{"title": "Brand strategy"}, {"title": "Logo design"}, {"title": "Brand identity"}, {"title": "Brand guidelines"}, {"title": "Brand collateral"}, {"title": "Visual systems"}]'),
  ('seo', '[{"title": "Technical SEO"}, {"title": "On-page SEO"}, {"title": "Off-page SEO"}, {"title": "Local SEO"}, {"title": "Keyword strategy"}, {"title": "Content optimisation"}]'),
  ('website-development', '[{"title": "Corporate websites"}, {"title": "Business websites"}, {"title": "E-commerce"}, {"title": "Custom web applications"}, {"title": "Responsive development"}, {"title": "Website optimisation"}]')
) as seed (slug, items)
where s.slug = seed.slug and s.capabilities = '[]'::jsonb;

-- Artwork from public/art, where a service or article has no picture yet.
update public.services s set image = seed.image::jsonb from (values
  ('graphic-design', '{"id": "a27f0000-0000-4000-8000-000000000004", "path": "art/graphic.jpg", "alt": "Black and white diamonds and bars arranged on a red ground", "width": 1600, "height": 1600}'),
  ('social-media-management', '{"id": "a27f0000-0000-4000-8000-000000000005", "path": "art/social.jpg", "alt": "A field of dark diamonds with a wave spreading from one bright red diamond", "width": 1600, "height": 1600}'),
  ('ppc-advertising', '{"id": "a27f0000-0000-4000-8000-000000000006", "path": "art/ppc.jpg", "alt": "Rings of white and black bars closing in on a red diamond", "width": 1600, "height": 1600}'),
  ('branding', '{"id": "a27f0000-0000-4000-8000-000000000007", "path": "art/branding.jpg", "alt": "A white diamond taken out of a black block, on a red ground", "width": 1600, "height": 1600}'),
  ('seo', '{"id": "a27f0000-0000-4000-8000-000000000008", "path": "art/seo.jpg", "alt": "A stack of dark bars with one red bar standing out", "width": 1600, "height": 1600}'),
  ('website-development', '{"id": "a27f0000-0000-4000-8000-000000000009", "path": "art/web.jpg", "alt": "The parts of a web page floating in front of each other, with one red button", "width": 1600, "height": 1600}')
) as seed (slug, image)
where s.slug = seed.slug and s.image is null;
update public.posts p set cover = seed.cover::jsonb from (values
  ('what-makes-a-brand-recognisable', '{"id": "a27f0000-0000-4000-8000-000000000010", "path": "art/glance.jpg", "alt": "A field of white diamonds with a single red one rising out of it", "width": 1600, "height": 1000}'),
  ('a-practical-seo-checklist', '{"id": "a27f0000-0000-4000-8000-000000000011", "path": "art/checklist.jpg", "alt": "Red diamonds next to dark bars, set out like a checklist, with three of five lit", "width": 1600, "height": 1000}')
) as seed (slug, cover)
where p.slug = seed.slug and p.cover is null;

-- Pages and site settings, published.
insert into public.documents (key, draft, published, published_at)
select key, content::jsonb, content::jsonb, now() from (values
('page/home', $json${
 "seo": {
  "title": "GRAPHIX_ | Creative & Digital Marketing Agency",
  "description": "GRAPHIX_ is a creative and digital marketing agency. We design brands, graphics, websites and campaigns that are built to be seen and to perform."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "label": "Creative & Digital Agency",
    "title": "Ideas that move brands forward.",
    "text": "We build distinctive brands, powerful digital experiences and performance-driven marketing that helps businesses grow.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "Explore Our Work",
     "href": "/portfolio"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000001",
     "path": "art/hero.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    },
    "video": {
     "id": "a27f0000-0000-4000-8000-000000000012",
     "path": "art/hero.mp4",
     "alt": "",
     "width": 1600,
     "height": 900
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-center"
   }
  },
  {
   "id": "positioning",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "More than creativity. A strategy for growth.",
    "text": "We bring branding, design, technology and digital marketing together to create consistent brand experiences that attract attention and drive business results.",
    "link": {
     "label": "About GRAPHIX_",
     "href": "/about"
    }
   }
  },
  {
   "id": "projects",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured projects",
    "link": {
     "label": "All projects",
     "href": "/portfolio"
    }
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "impact",
   "type": "stats",
   "enabled": true,
   "data": {
    "title": "GRAPHIX_ impact"
   }
  },
  {
   "id": "about",
   "type": "split",
   "enabled": true,
   "data": {
    "title": "We turn ideas into experiences that make a difference.",
    "text": "GRAPHIX_ brings creative thinking, strategic design and digital execution together to help businesses establish stronger brands and build meaningful customer experiences.\n\nWe combine design, content and digital marketing under one roof, so your brand looks and sounds the same everywhere your customers meet it.",
    "link": {
     "label": "About us",
     "href": "/about"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000002",
     "path": "art/about.jpg",
     "alt": "A tall diamond cut into thin black slices around a glowing red core",
     "width": 1400,
     "height": 1750
    }
   },
   "settings": {
    "background": "mist"
   }
  },
  {
   "id": "services",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Creative thinking. Strategic execution. Measurable growth.",
    "link": {
     "label": "All services",
     "href": "/services"
    }
   },
   "settings": {
    "layout": "stage"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our creative process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   },
   "settings": {
    "layout": "journey"
   }
  },
  {
   "id": "clients",
   "type": "clients",
   "enabled": true,
   "data": {
    "title": "Clients and partners"
   }
  },
  {
   "id": "insights",
   "type": "insights",
   "enabled": true,
   "data": {
    "title": "Featured insights",
    "link": {
     "label": "All insights",
     "href": "/insights"
    }
   },
   "settings": {
    "show": "latest"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/about', $json${
 "seo": {
  "description": "GRAPHIX_ is a creative and digital marketing agency. Learn who we are, what we believe and how we work."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "We create brands that are seen, remembered and chosen.",
    "text": "Creative thinking, strategic design and digital expertise come together at GRAPHIX_."
   }
  },
  {
   "id": "story",
   "type": "split",
   "enabled": true,
   "data": {
    "title": "Built around ideas. Driven by impact.",
    "text": "GRAPHIX_ is a creative and digital marketing agency. We work with businesses that want their brand to look considered and to produce results, not just to look good on a mood board.\n\nOur team covers graphic design, branding, social media, paid advertising, SEO and web development, so you have one partner who understands the whole picture."
   }
  },
  {
   "id": "impact",
   "type": "stats",
   "enabled": true,
   "data": {
    "title": "Big ideas, real impact"
   }
  },
  {
   "id": "purpose",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Our purpose",
    "items": [
     {
      "title": "Mission",
      "text": "To give every client work that is distinctive, clearly strategic and measurable."
     },
     {
      "title": "Vision",
      "text": "To be the agency businesses trust when they want their brand and their marketing to work together."
     }
    ]
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "values",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What we value",
    "items": [
     {
      "title": "Creativity",
      "text": "Distinctive ideas grounded in the brief, not trends for their own sake."
     },
     {
      "title": "Strategy",
      "text": "Every decision links back to a business goal you can track."
     },
     {
      "title": "Quality",
      "text": "Careful craft in typography, detail and every file we hand over."
     },
     {
      "title": "Performance",
      "text": "Fast pages, clean code and campaigns measured against real outcomes."
     },
     {
      "title": "Collaboration",
      "text": "Clear communication and shared ownership from the first call."
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "design-create-grow",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Design. Create. Grow.",
    "items": [
     {
      "title": "Design",
      "text": "Creating distinctive visual identities and communication."
     },
     {
      "title": "Create",
      "text": "Building digital experiences and creative assets."
     },
     {
      "title": "Grow",
      "text": "Developing marketing strategies that help businesses grow."
     }
    ]
   },
   "settings": {
    "layout": "rows",
    "background": "charcoal"
   }
  },
  {
   "id": "expertise",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Our expertise"
   },
   "settings": {
    "layout": "grid"
   }
  },
  {
   "id": "approach",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our approach",
    "text": "You see progress at each stage and have a clear say in every decision.",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {
    "title": "Let’s create something meaningful."
   },
   "settings": {
    "background": "red",
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/services', $json${
 "seo": {
  "description": "Graphic design, branding, social media management, PPC advertising, SEO and website development from GRAPHIX_."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Everything your brand needs to stand out and grow.",
    "text": "From brand identity to digital marketing and web experiences, we bring every part of your digital presence together."
   }
  },
  {
   "id": "overview",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Our services"
   },
   "settings": {
    "layout": "panels"
   }
  },
  {
   "id": "connected",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Connected capabilities",
    "text": "Six connected services, which we can deliver individually or together."
   },
   "settings": {
    "background": "mist",
    "layout": "beside",
    "height": "auto"
   }
  },
  {
   "id": "why",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Why GRAPHIX_",
    "items": [
     {
      "title": "Strategic thinking",
      "text": "Every decision links back to a business goal you can track."
     },
     {
      "title": "Creative execution",
      "text": "Distinctive ideas grounded in the brief, not trends for their own sake."
     },
     {
      "title": "Integrated expertise",
      "text": "Design, content and digital marketing under one roof, so your brand looks and sounds the same everywhere your customers meet it."
     },
     {
      "title": "Performance focus",
      "text": "Fast pages, clean code and campaigns measured against real outcomes."
     },
     {
      "title": "Transparent collaboration",
      "text": "Clear communication and shared ownership from the first call."
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {
    "title": "Let’s discuss your next project."
   },
   "settings": {
    "background": "red",
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/portfolio', $json${
 "seo": {
  "description": "Selected branding, graphic design, website and digital marketing work by GRAPHIX_."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Ideas brought to life.",
    "text": "A selection of creative work, digital experiences and marketing projects."
   }
  },
  {
   "id": "projects",
   "type": "projects",
   "enabled": true,
   "data": {
    "empty": "Our case studies are being prepared and will appear here. In the meantime, [talk to us](/contact) about your project."
   },
   "settings": {
    "show": "all"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/insights', $json${
 "seo": {
  "description": "Practical articles on design, branding, SEO, marketing and technology from the GRAPHIX_ team."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Ideas, insights and perspectives."
   }
  },
  {
   "id": "articles",
   "type": "insights",
   "enabled": true,
   "data": {
    "empty": "New articles are on their way."
   },
   "settings": {
    "show": "all"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/contact', $json${
 "seo": {
  "description": "Start a project with GRAPHIX_. Send us a brief and we will reply to arrange a call."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Let’s build something worth remembering.",
    "text": "Tell us about your project, your business and what you want to achieve."
   },
   "settings": {
    "height": "auto"
   }
  },
  {
   "id": "enquiry",
   "type": "contact",
   "enabled": true,
   "data": {
    "title": "Send us an enquiry",
    "text": "We reply to every enquiry.",
    "budgets": [
     {
      "label": "Under ₹50,000"
     },
     {
      "label": "₹50,000 – ₹2,00,000"
     },
     {
      "label": "₹2,00,000 – ₹5,00,000"
     },
     {
      "label": "Above ₹5,00,000"
     }
    ],
    "submit": "Send enquiry",
    "success": "Thank you. Your message has been received and we will be in touch soon.",
    "labels": {
     "name": "Full name",
     "email": "Email address",
     "phone": "Phone number",
     "company": "Company name",
     "website": "Website",
     "service": "Required service",
     "budget": "Project budget",
     "message": "Message",
     "choose": "Choose a service",
     "other": "Other",
     "noBudget": "Prefer not to say"
    }
   }
  },
  {
   "id": "closing",
   "type": "cta",
   "enabled": true,
   "data": {
    "title": "Not ready to write yet?",
    "text": "See what we can help with first.",
    "link": {
     "label": "Explore our services",
     "href": "/services"
    }
   },
   "settings": {
    "height": "auto",
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('page/not-found', $json${
 "blocks": [
  {
   "id": "message",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "This page could not be found.",
    "text": "The link may be out of date, or the page may have moved.",
    "primary": {
     "label": "Back to home",
     "href": "/"
    }
   },
   "settings": {
    "background": "white"
   }
  }
 ]
}$json$),
('global/header', $json${
 "nav": [
  {
   "link": {
    "label": "Home",
    "href": "/"
   }
  },
  {
   "link": {
    "label": "About",
    "href": "/about"
   }
  },
  {
   "link": {
    "label": "Services",
    "href": "/services"
   }
  },
  {
   "link": {
    "label": "Portfolio",
    "href": "/portfolio"
   }
  },
  {
   "link": {
    "label": "Insights",
    "href": "/insights"
   }
  },
  {
   "link": {
    "label": "Contact",
    "href": "/contact"
   }
  }
 ],
 "button": {
  "label": "Start a Project",
  "href": "/contact"
 },
 "menu": {
  "title": "Everything your brand needs to stand out and grow.",
  "text": "Six connected services, which we can deliver individually or together.",
  "link": {
   "label": "All services",
   "href": "/services"
  }
 }
}$json$),
('global/footer', $json${
 "text": "GRAPHIX_ is a creative and digital marketing agency. We design brands, graphics, websites and campaigns that are built to be seen and to perform.",
 "exploreTitle": "Explore",
 "links": [
  {
   "link": {
    "label": "About",
    "href": "/about"
   }
  },
  {
   "link": {
    "label": "Portfolio",
    "href": "/portfolio"
   }
  },
  {
   "link": {
    "label": "Insights",
    "href": "/insights"
   }
  },
  {
   "link": {
    "label": "Contact",
    "href": "/contact"
   }
  }
 ],
 "servicesTitle": "Services",
 "showServices": true,
 "contactTitle": "Contact",
 "copyright": "© {year} GRAPHIX_. All rights reserved.",
 "legal": [
  {
   "link": {
    "label": "Privacy Policy",
    "href": "/privacy-policy"
   }
  },
  {
   "link": {
    "label": "Terms and Conditions",
    "href": "/terms-and-conditions"
   }
  }
 ]
}$json$),
('global/contact', $json${
 "emailTitle": "Email",
 "email": "info@gra-phix.in",
 "phoneTitle": "Phone",
 "phone": "",
 "whatsappTitle": "WhatsApp",
 "whatsapp": "",
 "whatsappButton": true,
 "whatsappLabel": "Chat on WhatsApp",
 "socialTitle": "Follow us",
 "social": []
}$json$),
('global/stats', $json${
 "items": []
}$json$),
('global/clients', $json${
 "items": []
}$json$),
('global/testimonials', $json${
 "items": []
}$json$),
('global/cta', $json${
 "title": "Have an idea? Let’s make it happen.",
 "text": "Tell us what you want to build. We will help you turn it into something meaningful.",
 "link": {
  "label": "Start a Project",
  "href": "/contact"
 },
 "image": {
  "id": "a27f0000-0000-4000-8000-000000000003",
  "path": "art/cta.jpg",
  "alt": "",
  "width": 2400,
  "height": 1350
 }
}$json$),
('global/labels', $json${
 "service": "Explore service",
 "project": "View case study",
 "article": "Read article",
 "all": "All",
 "filter": "Filter by category",
 "by": "By",
 "relatedArticles": "Related articles",
 "client": "Client",
 "industry": "Industry",
 "overview": "Overview",
 "challenge": "Challenge",
 "strategy": "Strategy",
 "execution": "Execution",
 "gallery": "Gallery",
 "outcome": "Outcome",
 "relatedProjects": "Related projects",
 "play": "Play video",
 "pause": "Pause video"
}$json$),
('global/seo', $json${
 "siteName": "GRAPHIX_",
 "description": "GRAPHIX_ is a creative and digital marketing agency. We design brands, graphics, websites and campaigns that are built to be seen and to perform.",
 "robots": "User-agent: *\nAllow: /\nDisallow: /api/"
}$json$),
('global/loader', $json${
 "show": "first",
 "text": "Loading"
}$json$)
) as seed (key, content)
on conflict (key) do nothing;

-- Legal pages stay unpublished until the business supplies the text.
insert into public.documents (key, draft)
select key, content::jsonb from (values
('page/privacy-policy', $json${
 "seo": {
  "description": "How GRAPHIX_ collects, uses and protects personal information."
 },
 "blocks": [
  {
   "id": "policy",
   "type": "text",
   "enabled": true,
   "data": {
    "title": "Privacy Policy"
   }
  }
 ]
}$json$),
('page/terms-and-conditions', $json${
 "seo": {
  "description": "The terms that apply to using this website and working with GRAPHIX_."
 },
 "blocks": [
  {
   "id": "terms",
   "type": "text",
   "enabled": true,
   "data": {
    "title": "Terms and Conditions"
   }
  }
 ]
}$json$)
) as seed (key, content)
on conflict (key) do nothing;

-- One page per service.
insert into public.documents (key, draft, published, published_at)
select 'service-page/' || s.id, seed.content::jsonb, seed.content::jsonb, now() from (values
('graphic-design', $json${
 "seo": {
  "description": "Posters, brochures, presentations, packaging and campaign visuals, designed with a strong hierarchy and a point of view."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Design that communicates before words do.",
    "text": "Posters, brochures, presentations, packaging and campaign visuals, designed with a strong hierarchy and a point of view.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Social media creatives"
     },
     {
      "title": "Advertising creatives"
     },
     {
      "title": "Brochures"
     },
     {
      "title": "Corporate presentations"
     },
     {
      "title": "Packaging"
     },
     {
      "title": "Marketing materials"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Graphic Design"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('social-media-management', $json${
 "seo": {
  "description": "We plan, create and publish content, and manage day-to-day activity across the platforms your audience uses."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Build a social presence people remember.",
    "text": "We plan, create and publish content, and manage day-to-day activity across the platforms your audience uses.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Social strategy"
     },
     {
      "title": "Content planning"
     },
     {
      "title": "Creative production"
     },
     {
      "title": "Community management"
     },
     {
      "title": "Campaign management"
     },
     {
      "title": "Performance reporting"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Digital Marketing"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('ppc-advertising', $json${
 "seo": {
  "description": "Search and social advertising set up, managed and optimised against the outcomes that matter to your business."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Turn attention into measurable action.",
    "text": "Search and social advertising set up, managed and optimised against the outcomes that matter to your business.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Google Ads"
     },
     {
      "title": "Meta Ads"
     },
     {
      "title": "Campaign strategy"
     },
     {
      "title": "Audience targeting"
     },
     {
      "title": "Conversion tracking"
     },
     {
      "title": "Performance optimisation"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Digital Marketing"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('branding', $json${
 "seo": {
  "description": "Brand strategy, identity systems and guidelines that give your business a consistent, recognisable presence."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Create an identity that stands apart.",
    "text": "Brand strategy, identity systems and guidelines that give your business a consistent, recognisable presence.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Brand strategy"
     },
     {
      "title": "Logo design"
     },
     {
      "title": "Brand identity"
     },
     {
      "title": "Brand guidelines"
     },
     {
      "title": "Brand collateral"
     },
     {
      "title": "Visual systems"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Branding"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('seo', $json${
 "seo": {
  "description": "Technical, on-page, off-page and local SEO, with a content plan that answers what your customers are searching for."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Be found by the people looking for you.",
    "text": "Technical, on-page, off-page and local SEO, with a content plan that answers what your customers are searching for.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Technical SEO"
     },
     {
      "title": "On-page SEO"
     },
     {
      "title": "Off-page SEO"
     },
     {
      "title": "Local SEO"
     },
     {
      "title": "Keyword strategy"
     },
     {
      "title": "Content optimisation"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Digital Marketing"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$),
('website-development', $json${
 "seo": {
  "description": "Business sites, corporate sites, e-commerce stores and custom web applications, built with modern, maintainable technology."
 },
 "blocks": [
  {
   "id": "hero",
   "type": "hero",
   "enabled": true,
   "data": {
    "title": "Digital experiences built to perform.",
    "text": "Business sites, corporate sites, e-commerce stores and custom web applications, built with modern, maintainable technology.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    }
   }
  },
  {
   "id": "capabilities",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "Key capabilities",
    "items": [
     {
      "title": "Corporate websites"
     },
     {
      "title": "Business websites"
     },
     {
      "title": "E-commerce"
     },
     {
      "title": "Custom web applications"
     },
     {
      "title": "Responsive development"
     },
     {
      "title": "Website optimisation"
     }
    ]
   },
   "settings": {
    "layout": "columns"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": false,
   "data": {
    "title": "Benefits"
   },
   "settings": {
    "layout": "rows",
    "background": "mist"
   }
  },
  {
   "id": "process",
   "type": "process",
   "enabled": true,
   "data": {
    "title": "Our process",
    "steps": [
     {
      "title": "Discover",
      "text": "Understand the business, market, audience and goals."
     },
     {
      "title": "Strategize",
      "text": "Build a clear creative and marketing direction."
     },
     {
      "title": "Create",
      "text": "Design, develop and execute the solution."
     },
     {
      "title": "Grow",
      "text": "Launch, measure and continuously improve."
     }
    ]
   }
  },
  {
   "id": "work",
   "type": "projects",
   "enabled": true,
   "data": {
    "title": "Featured work",
    "category": "Websites"
   },
   "settings": {
    "show": "featured"
   }
  },
  {
   "id": "related",
   "type": "services",
   "enabled": true,
   "data": {
    "title": "Related services"
   },
   "settings": {
    "layout": "grid",
    "background": "mist"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": false,
   "data": {
    "title": "Questions and answers"
   }
  },
  {
   "id": "cta",
   "type": "cta",
   "enabled": true,
   "data": {},
   "settings": {
    "shade": "light",
    "focus": "right-center"
   }
  }
 ]
}$json$)
) as seed (slug, content)
join public.services s on s.slug = seed.slug
on conflict (key) do nothing;
