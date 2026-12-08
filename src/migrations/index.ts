import * as migration_20261207_100158_initial from './20261207_100158_initial';
import * as migration_20261207_100258_page_content from './20261207_100258_page_content';

export const migrations = [
  {
    up: migration_20261207_100158_initial.up,
    down: migration_20261207_100158_initial.down,
    name: '20261207_100158_initial',
  },
  {
    up: migration_20261207_100258_page_content.up,
    down: migration_20261207_100258_page_content.down,
    name: '20261207_100258_page_content'
  },
];
