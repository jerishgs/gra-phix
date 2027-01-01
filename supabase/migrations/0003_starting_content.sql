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
    "text": "Creative thinking, strategic design and digital expertise come together at GRAPHIX_.",
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000013",
     "path": "art/about-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third"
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
    "layout": "sentences",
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
    "layout": "rows"
   }
  },
  {
   "id": "design-create-grow",
   "type": "expand",
   "enabled": true,
   "data": {
    "title": "Design. Create. Grow.",
    "items": [
     {
      "title": "Design",
      "text": "Creating distinctive visual identities and communication.",
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000030",
       "path": "art/stationery.jpg",
       "alt": "A folder, letterhead, envelope and business cards on a red table",
       "width": 1600,
       "height": 1200
      }
     },
     {
      "title": "Create",
      "text": "Building digital experiences and creative assets.",
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000025",
       "path": "art/posts.jpg",
       "alt": "Seven square posts in black, white and red, standing one behind the other",
       "width": 1600,
       "height": 1200
      }
     },
     {
      "title": "Grow",
      "text": "Developing marketing strategies that help businesses grow.",
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000024",
       "path": "art/steps.jpg",
       "alt": "Black steps rising to a white diamond on a red ground",
       "width": 1600,
       "height": 1600
      }
     }
    ]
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
    "layout": "wall"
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
    "text": "From brand identity to digital marketing and web experiences, we bring every part of your digital presence together.",
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000014",
     "path": "art/services-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "red"
   }
  },
  {
   "id": "overview",
   "type": "services",
   "enabled": true,
   "data": {},
   "settings": {
    "layout": "panels"
   }
  },
  {
   "id": "connected",
   "type": "chain",
   "enabled": true,
   "data": {
    "title": "Connected capabilities",
    "text": "Six connected services, which we can deliver individually or together.",
    "items": [
     {
      "title": "Branding",
      "text": "Sets the look and the tone everything else uses."
     },
     {
      "title": "Graphic Design",
      "text": "Turns it into visuals for every format."
     },
     {
      "title": "Website Development",
      "text": "Gives those visuals a place where people can act."
     },
     {
      "title": "SEO",
      "text": "Helps people who are searching find that place."
     },
     {
      "title": "Digital Marketing",
      "text": "Brings more of the right people in, and shows what they respond to."
     }
    ]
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
    "layout": "steps"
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
    "text": "A selection of creative work, digital experiences and marketing projects.",
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000015",
     "path": "art/portfolio-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third"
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
    "title": "Ideas, insights and perspectives.",
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000016",
     "path": "art/insights-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "mist"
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
    "text": "Tell us about your project, your business and what you want to achieve.",
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000017",
     "path": "art/contact-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third"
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
     "other": "Other",
     "noBudget": "Prefer not to say"
    }
   },
   "settings": {
    "background": "black"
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
    "picture": false,
    "background": "red",
    "height": "auto"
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
 "projectTile": "View project",
 "article": "Read article",
 "story": "Read more",
 "all": "All",
 "filter": "Filter by category",
 "by": "By",
 "relatedArticles": "Related articles",
 "contents": "On this page",
 "share": "Share this article",
 "copy": "Copy link",
 "copied": "Link copied",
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
    "text": "Clear, confident visuals for print and digital.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000018",
     "path": "art/graphic-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "red"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Posters, brochures, presentations, packaging and campaign visuals, designed with a strong hierarchy and a point of view."
   }
  },
  {
   "id": "showcase",
   "type": "gallery",
   "enabled": true,
   "data": {
    "title": "What we design",
    "text": "Shown here on our own brand, so that you see the design and nothing else.",
    "items": [
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000025",
       "path": "art/posts.jpg",
       "alt": "Seven square posts in black, white and red, standing one behind the other",
       "width": 1600,
       "height": 1200
      },
      "title": "Social media creatives",
      "text": "One look across every post."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000026",
       "path": "art/poster.jpg",
       "alt": "A lit poster in the dark with a white diamond inside a red one",
       "width": 1200,
       "height": 1500
      },
      "title": "Advertising creatives",
      "text": "One message, large enough to stop for."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000027",
       "path": "art/brochure.jpg",
       "alt": "A standing brochure with a red, a white and a black panel",
       "width": 1600,
       "height": 1200
      },
      "title": "Brochures",
      "text": "Pages that lead from the headline to the detail."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000028",
       "path": "art/slides.jpg",
       "alt": "The slides of a presentation laid out in rows",
       "width": 1600,
       "height": 1200
      },
      "title": "Corporate presentations",
      "text": "Slides that support the person speaking."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000029",
       "path": "art/packaging.jpg",
       "alt": "A black box with a red diamond on top of a flat white and red box",
       "width": 1200,
       "height": 1500
      },
      "title": "Packaging",
      "text": "Recognised before anyone has read a word."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000030",
       "path": "art/stationery.jpg",
       "alt": "A folder, letterhead, envelope and business cards on a red table",
       "width": 1600,
       "height": 1200
      },
      "title": "Marketing materials",
      "text": "Everything you hand over, from the folder to the business card."
     }
    ]
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What good design does",
    "items": [
     {
      "title": "Understood at a glance",
      "text": "A clear order of headline, picture and detail tells people what matters first."
     },
     {
      "title": "Recognised everywhere",
      "text": "The same colours, type and layout on every piece, so people know it is you."
     },
     {
      "title": "Right for its place",
      "text": "A poster, a post and a box are read in different ways. Each one is designed for where it is seen."
     },
     {
      "title": "Easier to continue",
      "text": "Layouts that can be used again, so the next brochure does not start from zero."
     }
    ]
   },
   "settings": {
    "layout": "steps",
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "What do you need from us to start?",
      "answer": "A short description of what the design is for, who should see it and where it will be used. Your logo, brand colours, texts and pictures help, if you have them."
     },
     {
      "question": "We have no brand guidelines yet. Is that a problem?",
      "answer": "No. We can work from your logo and from what you already use, or set up a few simple rules first, so that everything fits together."
     },
     {
      "question": "Do you design for print and for screens?",
      "answer": "Yes. Brochures and packaging are prepared for print. Posts, banners and presentations are prepared for the screens they are shown on."
     }
    ]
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
    "text": "Content and community management that stays on-brand.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000019",
     "path": "art/social-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "We plan, create and publish content, and manage day-to-day activity across the platforms your audience uses."
   }
  },
  {
   "id": "showcase",
   "type": "feed",
   "enabled": true,
   "data": {
    "title": "One look, post after post.",
    "text": "Every post is different, and all of them belong together. These examples are made for our own brand.",
    "profile": "GRAPHIX_",
    "posts": [
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000031",
       "path": "art/post-1.jpg",
       "alt": "Red post with the words: Have an idea?",
       "width": 1080,
       "height": 1080
      },
      "caption": "Have an idea? Tell us about it."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000032",
       "path": "art/post-2.jpg",
       "alt": "Dark post with the words: Seen. Remembered. Chosen.",
       "width": 1080,
       "height": 1080
      },
      "caption": "Three words we keep in mind for every brand."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000033",
       "path": "art/post-3.jpg",
       "alt": "White post with a black and a red diamond and the words: Ideas brought to life.",
       "width": 1080,
       "height": 1080
      },
      "caption": "From a first sketch to something people can hold, click or share."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000034",
       "path": "art/post-4.jpg",
       "alt": "Light post with four red diamonds on a line and the words: Discover, Strategize, Create, Grow",
       "width": 1080,
       "height": 1080
      },
      "caption": "Discover, Strategize, Create, Grow. How we work on every project."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000035",
       "path": "art/post-5.jpg",
       "alt": "Black post with the words: Distinctive ideas, not trends for their own sake.",
       "width": 1080,
       "height": 1080
      },
      "caption": "One of the five values we work by."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000036",
       "path": "art/post-6.jpg",
       "alt": "The GRAPHIX_ logo in front of a pattern of red and black diamonds",
       "width": 1080,
       "height": 1080
      },
      "caption": "Our symbol, repeated until it becomes a pattern."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000037",
       "path": "art/post-7.jpg",
       "alt": "Red post with a white diamond taken out of a black block",
       "width": 1080,
       "height": 1080
      },
      "caption": "An identity is already in the business. We take it out and make it visible."
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000038",
       "path": "art/post-8.jpg",
       "alt": "White post with a red diamond among white ones and the words: Be found by the people looking for you.",
       "width": 1080,
       "height": 1080
      },
      "caption": "What good SEO comes down to."
     }
    ]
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
    "layout": "list"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What steady content does",
    "items": [
     {
      "title": "A steady presence",
      "text": "Posts are planned ahead, so your channels stay active in busy weeks too."
     },
     {
      "title": "One voice",
      "text": "Captions, pictures and replies sound like they come from the same company."
     },
     {
      "title": "Closer to your audience",
      "text": "Comments and messages get an answer, and what people ask shapes what comes next."
     },
     {
      "title": "Clear reports",
      "text": "You see what was published, how people reacted and what we change next."
     }
    ]
   },
   "settings": {
    "layout": "steps",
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "Which platforms should we be on?",
      "answer": "The ones your customers use. That is often one or two done well, rather than all of them. We decide this together at the start."
     },
     {
      "question": "Do we see posts before they go out?",
      "answer": "Yes. You see the content plan and can comment on every post before it is published."
     },
     {
      "question": "Who answers comments and messages?",
      "answer": "Whatever suits you. We can answer in your brand’s voice and pass on anything that needs your team."
     },
     {
      "question": "Can you use our own photos and videos?",
      "answer": "Yes, please. Your people, products and places show what no stock photo can."
     }
    ]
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
    "text": "Paid campaigns managed for measurable results.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000020",
     "path": "art/ppc-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "mist"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Search and social advertising set up, managed and optimised against the outcomes that matter to your business."
   }
  },
  {
   "id": "showcase",
   "type": "campaign",
   "enabled": true,
   "data": {
    "title": "Where should the budget go?",
    "text": "Some campaigns make people notice you. Others reach them when they are ready to act. Move the line and see how the plan changes.",
    "start": "Attention",
    "end": "Action",
    "slider": "Move between attention and action",
    "budget": "How the budget is split",
    "channels": [
     {
      "title": "Video",
      "from": 45,
      "to": 5
     },
     {
      "title": "Social",
      "from": 35,
      "to": 20
     },
     {
      "title": "Search",
      "from": 15,
      "to": 50
     },
     {
      "title": "Remarketing",
      "from": 5,
      "to": 25
     }
    ],
    "result": "What you get more of",
    "results": [
     {
      "title": "Reach",
      "from": 95,
      "to": 25
     },
     {
      "title": "Clicks",
      "from": 50,
      "to": 70
     },
     {
      "title": "Enquiries",
      "from": 15,
      "to": 80
     }
    ],
    "note": "An illustration with sample values, not data from a real campaign."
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
    "layout": "list"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What well-managed ads do",
    "items": [
     {
      "title": "Seen at the right moment",
      "text": "Search ads appear when someone is already looking for what you offer."
     },
     {
      "title": "Spending under control",
      "text": "You set the budget. It can be raised, lowered or paused at any time."
     },
     {
      "title": "Results you can trace",
      "text": "Conversion tracking shows which ads lead to calls, forms and sales."
     },
     {
      "title": "Better with every test",
      "text": "Ads, audiences and landing pages are compared, and the budget follows what works."
     }
    ]
   },
   "settings": {
    "layout": "steps",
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "How much should we spend?",
      "answer": "That depends on your market, on what a new customer is worth to you and on how fast you want to learn. We suggest a starting budget once we know your goals."
     },
     {
      "question": "Google Ads or Meta Ads?",
      "answer": "Google Ads reach people who are searching for something. Meta Ads reach people by their interests, before they search. Many businesses need both, in different shares."
     },
     {
      "question": "How soon will we see results?",
      "answer": "Ads can bring visits as soon as they run. It takes longer to learn which ads and audiences bring customers, so the beginning is for testing."
     }
    ]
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
    "text": "Identities that are distinctive and easy to apply.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000021",
     "path": "art/branding-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "red"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Brand strategy, identity systems and guidelines that give your business a consistent, recognisable presence."
   }
  },
  {
   "id": "showcase",
   "type": "identity",
   "enabled": true,
   "data": {
    "title": "One identity, everywhere.",
    "text": "Logo, symbol, typeface, pattern and voice follow the same few rules. This one is ours.",
    "colours": {
     "red": "Red",
     "black": "Black",
     "white": "White"
    },
    "pick": "Show it in",
    "parts": {
     "logo": "Logo",
     "symbol": "Symbol",
     "typeface": "Typeface",
     "pattern": "Pattern",
     "voice": "Tone of voice"
    },
    "typeface": "Manrope",
    "voice": "Seen, remembered and chosen.",
    "images": [
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000029",
       "path": "art/packaging.jpg",
       "alt": "A black box with a red diamond on top of a flat white and red box",
       "width": 1200,
       "height": 1500
      },
      "caption": "On packaging"
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000030",
       "path": "art/stationery.jpg",
       "alt": "A folder, letterhead, envelope and business cards on a red table",
       "width": 1600,
       "height": 1200
      },
      "caption": "On paper"
     },
     {
      "image": {
       "id": "a27f0000-0000-4000-8000-000000000026",
       "path": "art/poster.jpg",
       "alt": "A lit poster in the dark with a white diamond inside a red one",
       "width": 1200,
       "height": 1500
      },
      "caption": "On the street"
     }
    ]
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
    "layout": "list"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What a clear brand does",
    "items": [
     {
      "title": "Easy to recognise",
      "text": "A few strong choices, repeated everywhere, stay in people’s minds."
     },
     {
      "title": "Easier decisions",
      "text": "Written rules for logo, colour and language settle questions before they come up."
     },
     {
      "title": "The same everywhere",
      "text": "Website, packaging, posts and documents look like they come from one company."
     },
     {
      "title": "Room to grow",
      "text": "A system of parts that also fits new products, places and campaigns."
     }
    ]
   },
   "settings": {
    "layout": "steps",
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "What is the difference between a logo and a brand identity?",
      "answer": "The logo is one part. The identity also covers colours, typefaces, pictures, layout and language, and how they work together."
     },
     {
      "question": "Can you refresh our brand without starting over?",
      "answer": "Yes. We first look at what people already recognise, keep that, and improve what gets in the way."
     },
     {
      "question": "What do we get at the end?",
      "answer": "The logo in the formats you need, and guidelines that show how to use it. What else belongs in the package, such as stationery or templates, is agreed at the start."
     },
     {
      "question": "Do you also put the new brand to use?",
      "answer": "Yes. We also design websites, posts, packaging and print, so the new brand can appear everywhere at the same time."
     }
    ]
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
    "text": "Search visibility built on technical health and useful content.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000022",
     "path": "art/seo-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Technical, on-page, off-page and local SEO, with a content plan that answers what your customers are searching for."
   }
  },
  {
   "id": "showcase",
   "type": "search",
   "enabled": true,
   "data": {
    "title": "What moves a page up",
    "text": "Many small improvements add up. These are the six areas we work on.",
    "query": "creative and digital marketing agency",
    "result": {
     "title": "GRAPHIX_ | Creative & Digital Marketing Agency",
     "address": "gra-phix.in",
     "text": "We design brands, graphics, websites and campaigns that are built to be seen."
    },
    "items": [
     {
      "title": "Technical SEO",
      "text": "Search engines can reach, read and index every important page."
     },
     {
      "title": "On-page SEO",
      "text": "Titles, headings and text say clearly what a page is about."
     },
     {
      "title": "Off-page SEO",
      "text": "Other websites link to yours, because there is something worth linking to."
     },
     {
      "title": "Local SEO",
      "text": "People nearby find you on maps and in searches that name a place."
     },
     {
      "title": "Keyword strategy",
      "text": "We find out which words your customers use, and which of them matter."
     },
     {
      "title": "Content optimisation",
      "text": "Pages you already have become clearer, more useful and up to date."
     }
    ],
    "note": "An illustration. It does not show a real search result."
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What good search work does",
    "items": [
     {
      "title": "Found when it matters",
      "text": "Your pages answer the questions people type in before they buy."
     },
     {
      "title": "Visits that last",
      "text": "A useful page can keep bringing people in long after it was written."
     },
     {
      "title": "A better website",
      "text": "What helps search engines, such as speed, structure and clear text, helps visitors too."
     },
     {
      "title": "Closer to your customers",
      "text": "Search terms show what people want and the words they use for it."
     }
    ]
   },
   "settings": {
    "layout": "steps",
    "background": "white"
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "How long does SEO take?",
      "answer": "Longer than ads. Search engines need time to find and judge changes, and competitors do not stand still. Technical fixes often show an effect earlier than new content."
     },
     {
      "question": "Can you promise the first place on Google?",
      "answer": "No, and nobody can. Search engines decide that themselves. What we can do is give them, and your visitors, good reasons to choose your pages."
     },
     {
      "question": "Do we need SEO if we already run ads?",
      "answer": "The two work well together. Ads bring visits for as long as you pay for them. Good pages can keep bringing visits, and ads show which search terms are worth the effort."
     },
     {
      "question": "What is local SEO?",
      "answer": "It helps people nearby find you, for example on maps and in searches that name a place. It matters if customers come to you or if you serve a certain area."
     }
    ]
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
    "text": "Fast, accessible websites built to be found and to convert.",
    "primary": {
     "label": "Start a Project",
     "href": "/contact"
    },
    "secondary": {
     "label": "All services",
     "href": "/services"
    },
    "image": {
     "id": "a27f0000-0000-4000-8000-000000000023",
     "path": "art/web-wide.jpg",
     "alt": "",
     "width": 2400,
     "height": 1350
    }
   },
   "settings": {
    "layout": "cover",
    "shade": "light",
    "focus": "right-third",
    "background": "mist"
   }
  },
  {
   "id": "introduction",
   "type": "statement",
   "enabled": true,
   "data": {
    "title": "Business sites, corporate sites, e-commerce stores and custom web applications, built with modern, maintainable technology."
   }
  },
  {
   "id": "showcase",
   "type": "devices",
   "enabled": true,
   "data": {
    "title": "At home on every screen",
    "text": "The same content, laid out for the screen it is seen on. This is the website you are looking at.",
    "address": "gra-phix.in",
    "desktop": {
     "id": "a27f0000-0000-4000-8000-000000000039",
     "path": "art/site-wide.jpg",
     "alt": "The Services page of this website from top to bottom on a wide screen",
     "width": 1800,
     "height": 7088
    },
    "phone": {
     "id": "a27f0000-0000-4000-8000-000000000040",
     "path": "art/site-phone.jpg",
     "alt": "The Services page of this website from top to bottom on a phone",
     "width": 780,
     "height": 12428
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
    "layout": "list"
   }
  },
  {
   "id": "benefits",
   "type": "features",
   "enabled": true,
   "data": {
    "title": "What a well-built website does",
    "items": [
     {
      "title": "Quick to load",
      "text": "Light pages and well-prepared pictures, so nobody leaves before the page is there."
     },
     {
      "title": "Easy to use",
      "text": "Clear structure, readable contrast and controls that also work without a mouse."
     },
     {
      "title": "Ready to be found",
      "text": "Clean code and a sensible order give search engines what they need."
     },
     {
      "title": "Built to change",
      "text": "Texts, pictures and pages can be updated as your business moves on."
     }
    ]
   },
   "settings": {
    "layout": "steps",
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
    "layout": "wall"
   }
  },
  {
   "id": "faq",
   "type": "faq",
   "enabled": true,
   "data": {
    "title": "Questions and answers",
    "items": [
     {
      "question": "What do you need from us to start?",
      "answer": "Your goals, examples of websites you like and, if you have them, your logo, texts and pictures. We help with whatever is missing."
     },
     {
      "question": "Can we update the website ourselves?",
      "answer": "Yes, if you want to. We can set it up so that texts, pictures and pages can be changed without touching code."
     },
     {
      "question": "Can you rebuild our current website?",
      "answer": "Yes. We look at what works and what does not, and make sure that existing addresses keep working, so that you do not lose visitors from search engines."
     },
     {
      "question": "Will it work on phones?",
      "answer": "Yes. Every layout is designed for small screens too, not just made narrower."
     }
    ]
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
