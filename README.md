# Girma Ashetu Asefa — GitHub Pages portfolio

Personal website and project showcase. [Visit the site](https://girma-ashetu.github.io/) or explore the [React portfolio and content studio](https://github.com/Girma-Ashetu/my-portfolio).

## Run locally

For the static pages, serve the repository root from a local web server and open `index.html`.

To run the optional Express and MySQL features locally:

1. Install dependencies with `npm ci`.
2. Create a local MySQL database and apply [schema.sql](schema.sql).
3. Set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `JWT_SECRET` in a local environment file or your shell.
4. Run `npm start` and open [http://localhost:5001](http://localhost:5001).

The public GitHub Pages site serves the static frontend. Running the API, database, and admin features requires a Node.js host.

## Project files

- [index.html](index.html), [about.html](about.html), [projects.html](projects.html), and [contact.html](contact.html) contain the public pages.
- [server.js](server.js) starts the API, and [db.js](db.js) configures the database connection.
