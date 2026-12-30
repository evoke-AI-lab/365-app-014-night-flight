const path={
 arrow:'M4 12h16m-6-6 6 6-6 6',left:'M20 12H4m6 6-6-6 6-6',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 play:'M7 4v16l13-8z',pause:'M8 4v16M16 4v16',stop:'M5 5h14v14H5z',x:'M5 5l14 14M5 19L19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',open:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
 file:'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h4',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 pen:'M4 16l12-13 5 5L8 20l-5 1zM14 6l4 4',check:'M4 13l5 5L20 6',clock:'M12 3a9 9 0 1 0 .001 0zM12 7v5l3 2',
 photo:'M3 4h18v16H3zM4 17l5-6 5 5 3-3 4 4M15 8a1 1 0 1 0 .01 0z',eye:'M2 12Q12 -3 22 12 12 27 2 12zM12 9a3 3 0 1 0 .01 0z',
 undo:'M7 4l-5 5 5 5M2 9h11a6 6 0 0 1 0 12H9',trash:'M4 6h16M6 7l1 14h10l1-14M9 6V3h6v3M10 10v7m4 0v-7',
 note:'M9 17V5l11-2v12M9 9l11-2M6 15a3 3 0 1 0 .01 0M17 13a3 3 0 1 0 .01 0',swap:'M3 8h18l-5-5M21 16H3l5 5',
 focus:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',search:'M10 3a7 7 0 1 0 .01 0zM15 15l6 6',link:'M13 4h7v7m0-7L9 15M9 5H4v15h15v-5',
 flag:'M5 21V3q4-2 7 0t7 0v10q-4 2-7 0t-7 0',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',pin:'M12 22Q4 14 4 10a8 8 0 0 1 16 0q0 4-8 12M12 7a3 3 0 1 0 .01 0z',
 star:'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 info:'M12 3a9 9 0 1 0 .001 0zM12 11v5m0-9v.3',copy:'M8 8h12v13H8zM4 16V3h11',table:'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v4M8 21h8',volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14'}
export const symbol=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path[name]||path.info}"/></svg>`
