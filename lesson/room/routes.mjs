import { dd365Files } from '../../lib/i18n.ts'

export const design = {
  main: {
    head: '#w4 > header.rBar, #app > header.top',
    guide: 'd:@help',
    nav: ['d:@lab', 'd:@out'],
    undo: 'd:bundo',
    files: [
      {
        action: 'd:@out',
        caption: dd365Files.main_primary_1,
      },
    ],
    save: 'd:@out>f:2',
    open: 'd:@out>f:3',
    alternate: {
      head: '#w4 > header.rBar, #app > header.top',
      guide: 'a:_help',
      demo: '.demoLaunch',
      nav: ['a:_tasks', 'a:_project'],
      files: [
        {
          action: 'a:_export',
          caption: dd365Files.main_alternate_1,
        },
      ],
      when: 'body:not(.inRoom)',
      undo: 'a:undo',
      redo: 'a:redo',
      save: null,
      open: null,
    },
  },
}
