import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Book } from './book.entity';

import { CreateBookDto } from './dto/book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService implements OnModuleInit {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
  ) {}

  async onModuleInit() {
    if (process.env.DEMO_SEED_BOOKS !== 'true') return;
    await this.bookRepository.manager.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock(7263401)');
      const books = manager.getRepository(Book);
      if (await books.count() > 0) return;
      await books.save([
        { title: 'Clean Code', author: 'Robert C. Martin', quantity: 8 },
        { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', quantity: 8 },
        { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', quantity: 8 },
        { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen et al.', quantity: 8 },
        { title: 'The Design of Everyday Things', author: 'Don Norman', quantity: 8 },
      ]);
    });
  }

  async create(createBookDto: CreateBookDto) {
    const book = this.bookRepository.create(createBookDto);

    await this.bookRepository.save(book);

    return {
      message: 'Book added successfully',
      book,
    };
  }

  async findAll() {
    const books = await this.bookRepository.find();

    return books;
  }

  async update(
    id: number,
    updateBookDto: UpdateBookDto,
  ) {
    await this.bookRepository.update(id, updateBookDto);

    return {
      message: 'Book updated successfully',
    };
  }

  async remove(id: number) {
    await this.bookRepository.delete(id);

    return {
      message: 'Book deleted successfully',
    };
  }
}