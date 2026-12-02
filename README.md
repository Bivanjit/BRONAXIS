# BRONAXIS

BRONAXIS is a digital systems studio focused on AI automation, software development, and workflow systems.

The website presents our services, selected work, process, and contact information.

## Services

• AI automation  
• Workflow systems  
• Software development  
• Internal tools  
• API integrations  
• Digital systems

## Tech Stack

React  
TypeScript  
Vite  
Tailwind CSS  
React Three Fiber

## Development

Install dependencies:

npm install

Start the development server:

npm run dev

Create a production build:

npm run build

Preview the production build:

npm run preview

## Project Structure

`SITE_URL` in `src/data/site.ts` is the single source for canonical URLs, Open Graph
URLs and the sitemap. Change it there, then update the absolute `https://bronaxis.in`
URLs in `index.html` (the `og:image` and the JSON-LD block) and the `Sitemap:` line in
`public/robots.txt`.

src/components contains the website components.

src/data contains the site's content, including services, projects, process, contact details, and site configuration.

src/styles contains the global styles and design system.

public contains static assets such as images, fonts, and icons.

## Contact

For project inquiries, visit:

https://bronaxis.in

## License

This repository contains the BRONAXIS website and its original content and design.

<!-- Deployment configuration is managed by Cloudflare Pages. -->