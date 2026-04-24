const axios = require('axios')

class SearchController {

  static api = axios.create({
    baseURL: 'https://openlibrary.org',
    headers: {
      'User-Agent': 'Booktiv8 (aarquettejs@students.hacktiv8.ac.id)'
    }
  });

  static async searchBookTitle(req, res, next) {
    try {
      let { q, limit, page } = req.query;
      if (!q) throw { name: 'BadRequest', message: 'Book title is required' };
      if (limit && isNaN(parseFloat(limit))) throw { name: 'BadRequest', message: 'Limit must be a number' };

      if (page && isNaN(parseFloat(page)) && !Number.isInteger(Number(page))) throw { name: 'BadRequest', message: 'Page must be an integer' };

      limit = [10, 20, 30].includes(Number(limit)) ? parseInt(limit) : 10;
      page = Number(page) ?? 1;

      const query = { q, limit, offset: (page - 1) * limit };
      const fields = ['key', 'title', 'author_name', 'cover_i', 'publish_year', 'isbn', 'has_fulltext', 'ia','editions'];
      query.fields = fields.join(',');

      const { data } = await SearchController.api.get('/search.json', { params: query });
      console.log(data)

      data.docs.forEach(el => console.log(el.editions.docs))

      // Response Structure
      /*{
        numFound: 870,
        start: 10,
        numFoundExact: true,
        num_found: 870,
        documentation_url: 'https://openlibrary.org/dev/docs/api/search',
        q: 'the lord of the rings',
        offset: 10,
        docs: [
          {
            author_name: [                -> NOT STABLE
                "J.R.R. Tolkien",
                "Christopher Tolkien"
            ],
            cover_i: 14625634,            -> NOT STABLE
            has_fulltext: true,
            key: '/works/OL27491W',
            publish_year: [
                1999,
                2000,
              ],
            title: 'The War of the Ring',
            editions: {
              "numFound": 1,
              "start": 0,
              "numFoundExact": true,
              "docs": [
                {
                  "key": "/books/OL7603614M",
                  "cover_i": 14625634,        -> NOT STABLE
                  "publish_year": [           -> NOT STABLE
                      "2000"
                  ],
                  "isbn": [                   -> NOT STABLE
                      "9780618083596",
                      "0618083596"
                  ],
                  "ia": [                     -> NOT STABLE
                      "warofring0000tolk"
                  ]
                }
              ]
            }
          }
        ]
      } */

      // Since the outputs are not stable, the goal of this function is to stabilize the output
      const output = {
        page,
        books:
          data.docs.map(book => {
            return {
              bookTitle: book.title,
              bookAuthor: book?.author_name ? book.author_name.join(';') : 'Unknown Author',
              workId: book.key.split('/')[2],
              bookId: book.editions.docs[0].key.split('/')[2],
              coverId: book.editions.docs[0]?.cover_i ?? book?.cover_i ?? null,
              iaId: book.editions.docs[0]?.ia ? book.editions.docs[0]?.ia[0] : (book?.ia ? book.ia[0] : null),
              isbn: book.editions.docs[0]?.isbn ? book.editions.docs[0].isbn[0] : (book?.isbn ? book.isbn[0] : null),
              publishYear: book.editions.docs[0]?.publish_year ? book.editions.docs[0]?.publish_year[0] : (book?.publish_year ? book.publish_year[0] : null),
              availableInIA: book.has_fulltext,
            }
          }),
        totalPages: Math.ceil(data.numFound / limit),
        totalBooks: data.numFound,
      }

      res.status(200).json(output);
    } catch (e) {
      next(e)
    }
  }

  static async searchBookDesc(req, res, next) {
    try {
      console.log(req.query)
      const { workId } = req.params;
      if (!workId) throw { name: 'BadRequest', message: 'Work ID is required' };

      try {
        const { data } = await SearchController.api.get(`/works/${workId}.json`);
      } catch (e) {
        if (e.response && e.response.status === 404) {
          throw { name: 'NotFound', message: 'Book not found' }
        } else {
          throw e;
        }
      }
      console.log(data)

      const output = {
        workId: data.key.split('/')[2],
        bookTitle: data.title,
        bookDesc: data.description ? (typeof data.description === 'string' ? data.description : data.description.value) : 'No description available',
      }

      res.status(200).json(output);
    } catch (e) {
      next(e)
    }
  }

  //TODO: Implement search by author and subject
  /*   static async searchBookAuthor(req, res, next) {
      try {
  
      } catch (e) {
        next(e)
      }
    }
  
    static async searchBookSubject(req, res, next) {
      try {
  
      } catch (e) {
        next(e)
      }
    } */

  /* static async (req, res, next) {
    try {

    } catch (e) {
      next(e)
    }
  } */
}

module.exports = SearchController;