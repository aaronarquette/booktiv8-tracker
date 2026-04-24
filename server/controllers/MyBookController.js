const { genAi } = require('../helpers/genai');
const { MyBook } = require('../models');
const SearchController = require('./SearchController');
const axios = require('axios');

class MyBookController {

  static async getMyBooks(req, res, next) {
    try {
      const mybooks = await MyBook.findAll({ where: { UserId: req.user.id } });

      if (!mybooks) throw { name: 'NotFound', message: 'No books found in your collection' };

      res.status(200).json(mybooks);
    } catch (e) {
      next(e)
    }
  }

  static async getMyBook(req, res, next) {
    try {
      const { id } = req.params;
      const mybook = await MyBook.findOne({ where: { id, UserId: req.user.id } });

      if (!mybook) throw { name: 'NotFound', message: 'Book not found' };
      res.status(200).json(mybook);
    } catch (e) {
      next(e)
    }
  }

  static async getMyBookSummary(req, res, next) {
    try {
      const { id } = req.params;
      const mybook = await MyBook.findOne({ where: { id, UserId: req.user.id } });

      if (!mybook) throw { name: 'NotFound', message: 'Book not found' };

      // Generate summary using Gemini API
      const prompt = `
        I have a book that I am currently reading. Here is the book data is JSON format

        ${JSON.stringify(mybook.dataValues, null, 2 )}
        Ignore the extra tags such as UserId, id, ChatId, createdAt, updatedAt. Focus on the bookTitle, bookAuthor, bookDesc, and other relevant fields about the book.

        Summarize the following book in 3-5 sentences, focusing on the book description and any other relevant information that can be inferred from the data. If the description is not available, find the content of the book based on the title, author, and other metadata online and make the summary from the data gathered online. If there is not enough information online to generate a good summary, respond with "Summary not available".
        
        Only provide the summary in the response, do not include any other text or information.`;
      const summary = await genAi(prompt);

      res.status(200).json({ summary });
    } catch (e) {
      console.log(e)
      next(e)
    }
  }

  static async addMyBook(req, res, next) {
    try {
      const { id } = req.params;

      if (!id) throw { name: 'BadRequest', message: 'Book ID is required' };

      const myBook = await MyBook.build()

      let { data } = await SearchController.api.get(`/books/${id}.json`);

      myBook.UserId = req.user.id;
      myBook.workId = data.works[0].key.split('/')[2];
      myBook.bookId = data.key.split('/')[2];
      myBook.isbn = data?.isbn_10 ? data.isbn_10[0] : null;
      myBook.iaId = data?.ocaid ? data.ocaid : null;
      myBook.bookTitle = data.title;
      myBook.coverId = data?.covers ? data.covers[0] : null;

      ({ data } = await SearchController.api.get(`/works/${myBook.workId}.json`));
      // myBook.bookAuthor = data?.authors ? data.authors.map(author => author.name).join(';') : null;
      myBook.bookDesc = data?.description?.value ?? 'No description available';

      ({ data } = await SearchController.api.get(`/search.json`, {
        params: {
          q: myBook.workId,
          fields: ['key', 'title', 'author_name', 'cover_i', 'publish_year', 'isbn', 'has_fulltext', 'ia', 'editions'].join(',')
        }
      }));
      let currBookData = data.docs.find(book => book.key.split('/')[2] === myBook.workId);

      myBook.bookAuthor = currBookData?.author_name ? currBookData.author_name.join(';') : null;
      myBook.availableInIA = currBookData.has_fulltext;
      myBook.isbn ??= currBookData?.isbn ? currBookData.isbn[0] : null;
      myBook.iaId ??= currBookData?.ia ? currBookData.ia[0] : null;
      myBook.coverId ??= currBookData?.cover_i ?? null;

      await myBook.validate()
      await myBook.save();
      await myBook.reload();

      res.status(200).json({ id: myBook.id, message: 'Book added to your collection', });

    } catch (e) {
      console.log(e)
      if (e.response && e.response.status === 404 && e.name === 'AxiosError') {
        next({ name: 'NotFound', message: 'Book not found' })
      }
      next(e)
    }
  }

  static async updateMyBookStatus(req, res, next) {
    try {

      const { id } = req.params;

      const mybook = await MyBook.findOne({ where: { id, UserId: req.user.id } });

      if (!mybook) throw { name: 'NotFound', message: 'Book not found' };
      mybook.isReading = !mybook.isReading;
      await mybook.save();

      res.status(200).json({ message: `Book status updated to ${mybook.isReading ? 'Reading' : 'Completed'}` });
    } catch (e) {
      next(e)
    }
  }

  static async updateMyBookNotes(req, res, next) {
    try {
      const { id } = req.params;
      const { notes } = req.body;

      const mybook = await MyBook.findOne({ where: { id, UserId: req.user.id } });

      if (!mybook) throw { name: 'NotFound', message: 'Book not found' };

      mybook.notes = notes;
      await mybook.save();

      res.status(200).json({ message: 'Book notes updated successfully' });
    } catch (e) {
      next(e)
    }
  }

  static async deleteMyBook(req, res, next) {
    try {
      const { id } = req.params;

      const mybook = await MyBook.findOne({ where: { id, UserId: req.user.id } });

      if (!mybook) throw { name: 'NotFound', message: 'Book not found' };

      await mybook.destroy();

      res.status(200).json({ message: 'Book removed from your collection' });
    } catch (e) {
      next(e)
    }
  }

  /* static async (req, res, next) {
    try {
      
    } catch (e) {
      next(e)
    }
  } */
}

module.exports = MyBookController;