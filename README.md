# simpsonresearch.ca ![Stars](https://img.shields.io/github/stars/realTristan/simpsonresearch.ca?color=brightgreen) ![Watchers](https://img.shields.io/github/watchers/realTristan/simpsonresearch.ca?label=Watchers)

![The home page: the logo as a galaxy, with Simpson Research in front](.github/preview.webp)

![A project you fly past on the projects page](.github/projects.webp)

# Setup

You need Node.js 22 or newer.

```bash
git clone https://github.com/realTristan/simpsonresearch.ca.git
cd simpsonresearch.ca
npm install
npm run dev
```

Then open http://localhost:3000. The project list comes from GitHub and refreshes every hour, so there is nothing to configure. If GitHub ever limits the requests, set `GITHUB_TOKEN` to a token with no permissions. `simpsonresearch.ca/<repo>` opens that repo on GitHub.

# Where things are

- `src/lib/galaxy`: the galaxy on the home page, made from the logo with [three.js](https://threejs.org)
- `src/components/project-flight.tsx`: flies past the projects as you scroll, with [Motion](https://motion.dev)
- `src/lib/star-field.ts`: the stars behind the projects, and light speed
- `src/lib/github.ts`: loads, filters and sorts the projects
- `src/lib/showcase.ts`: which projects have a screenshot
- `src/app/projects`: the projects page
- `src/app/[project]`: the short links

# License

MIT License

Copyright (c) 2022 Tristan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
