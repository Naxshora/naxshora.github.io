"use strict";

// All geometry below was drawn for Naxshora. Names and documented uses come from the cited text.
const ornament = (() => {
  const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const dot = (x,y,r=1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const path = d => `<path d="${d}"/>`;
  const at = (markup, x, y, scale=1, rotation=0) => `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${markup}</g>`;
  const around = (markup,n) => Array.from({length:n},(_,i)=>at(markup,0,0,1,i*360/n)).join("");
  const dots = (n,r) => around(dot(0,-r),n);
  const ring = (n,r) => circle(0,0,r)+dots(n,r+4);
  const floral = (n,r,width,pointed=false) => {
    const petal = pointed ? path(`M0 -6 Q-${width} -${r*.52} 0 -${r} Q${width} -${r*.52} 0 -6Z`) :
      path(`M0 -6 C-${width} -${r*.45} -${width} -${r} 0 -${r} C${width} -${r} ${width} -${r*.45} 0 -6Z`);
    return around(petal,n)+circle(0,0,5)+dot(0,0,1.7);
  };
  const leaf = path("M-26 16Q-25 -21 29 -26Q27 15 -11 22Q-19 22 -26 16ZM-31 24Q-5 12 24 -22M-17 16l-2 -14M-7 11l3 -18M4 2l12 1M13 -7l7 -1");
  const ivyLeaf = path("M0 21C-11 9 -25 5 -22 -8C-19 -20 -7 -19 0 -10C7 -19 19 -20 22 -8C25 5 11 9 0 21ZM0 16V-8");
  const branch = path("M-36 23Q-11 9 34 -22")+at(leaf,-10,-2,.47,-24)+at(leaf,12,14,.46,77)+at(leaf,23,-16,.33,4);
  const vine = path("M-39 10C-18 -25 0 29 20 -3Q30 -18 39 -10")+at(ivyLeaf,-23,-9,.55,165)+at(ivyLeaf,3,17,.47,4)+at(ivyLeaf,23,-10,.5,157);
  const basic = path("M28 -40C9 -35 -18 -20 -30 3C-42 27 -19 43 2 36C26 29 34 11 23 -3C15 -13 14 -25 28 -40Z");
  const inner = path("M14 -24C-4 -14 -17 -3 -20 11C-25 29 -9 33 1 27C16 20 19 10 11 1C5 -6 7 -17 14 -24Z");
  const curls = path("M-11 19C-8 8 3 8 3 15C3 20 -4 22 -5 18C-6 15 -2 13 0 15");
  const simpleButa = basic+inner+curls+dot(-23,25)+dot(-28,19)+dot(11,24);
  const almond = path("M-31 23Q-22 -16 33 -28Q24 13 -31 23ZM-19 16Q-2 -9 22 -20")+at(floral(5,14,7),1,2,.65)+dot(-25,18)+dot(27,-24);
  const compact = path("M13 -34C-9 -24 -25 -8 -25 10C-25 28 -13 35 1 31C20 26 23 10 14 0C5 -10 7 -22 13 -34Z");
  const tree = path("M0 35V-38M0 26Q-12 5 -28 9M0 26Q12 5 28 9M0 10Q-12 -10 -23 -7M0 10Q12 -10 23 -7M0 -4Q-11 -23 -17 -21M0 -4Q11 -23 17 -21")+
    at(leaf,-22,8,.28,-120)+at(leaf,22,8,.28,22)+at(leaf,-19,-8,.26,-117)+at(leaf,19,-8,.26,22)+at(leaf,0,-26,.28,-54)+dot(0,38);
  const rose = path("M0 34C-19 37 -29 21 -24 11C-38 1 -29 -17 -17 -18C-13 -37 10 -39 17 -23C34 -24 39 -4 27 5C37 22 17 37 0 34Z")+
    path("M0 25C-15 27 -22 15 -18 5C-20 -4 -12 -18 0 -16C13 -19 23 -4 18 5C21 18 9 27 0 25Z M-9 6C-13 -2 -4 -10 4 -7C13 -3 9 8 2 10C-2 11 -6 7 -4 3C-2 0 2 1 2 4");
  const fruit = path("M-10 -18L-16 -35L-5 -28L0 -37L5 -28L16 -35L10 -18C35 -10 39 10 21 29C8 42 -13 39 -26 26C-40 11 -33 -12 -10 -18Z")+dots(9,18)+circle(0,0,9)+dot(0,0,2);
  const blossom = path("M-16 25Q-14 4 -27 -10L-8 -6L0 -32L8 -6L27 -10Q14 4 16 25Q0 35 -16 25ZM0 29V-14M-9 23l-4 -20M9 23l4 -20")+dot(-19,-17)+dot(19,-17);
  const bird = (tail, crest="") => path(`M-35 13${tail}Q-4 0 7 -6C10 -21 24 -22 28 -12L38 -10L28 -6C23 12 5 24 -12 23Q-23 23 -35 13ZM-10 14Q3 -3 19 -4Q14 12 -5 21M-3 24l-4 11M4 21l3 10`)+dot(22,-13,1.8)+crest;
  const songbird = bird("L-24 3L-39 -1L-27 -6");
  const fish = path("M-18 -2L-37 -18V18L-18 3C-4 21 20 23 38 0C19 -21 -4 -22 -18 -2ZM16 -14Q4 0 16 14M-11 0Q-6 -7 0 0Q6 7 10 0M-3 -17l11 -12 6 12M-1 17l10 9 4 -10")+dot(26,-3,2);
  const sun = ring(14,21)+around(path("M0 -28V-38"),14)+floral(6,15,7,true);
  const crescent = path("M15 -34A35 35 0 1 0 32 25A31 31 0 0 1 15 -34Z")+at(around(path("M0 -3V-10"),8),16,-3,.9)+dot(29,-14)+dot(11,13);
  const medallion = ring(24,31)+around(path("M0 -7Q-18 -16 0 -29Q18 -16 0 -7Z M0 -9V-26"),4)+circle(0,0,6);
  const pattern = (svg) => `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${svg}</g>`;

  const history = {
    buta:["Recorded among the wooden buta stamps discussed in the Basqal collection.","Basqal kolleksiyası haqqında bölmədə taxta buta qəliblərindən biri kimi göstərilir.","Указан среди деревянных штампов бута в описании баскальской коллекции."],
    book:["Documented in the published kelaghayi stamp catalogue.","Nəşr olunmuş kəlağayı qəlibləri kataloqunda sənədləşdirilib.","Задокументирован в опубликованном каталоге штампов кялагаи."],
    wood:["The catalogue records a wooden kelaghayi stamp under this name.","Kataloqda bu adla taxta kəlağayı qəlibi göstərilir.","В каталоге под этим названием указан деревянный штамп для кялагаи."],
    metal:["The catalogue records a metal kelaghayi stamp under this name.","Kataloqda bu adla metal kəlağayı qəlibi göstərilir.","В каталоге под этим названием указан металлический штамп для кялагаи."],
    strip:["Recorded as a border ornament in a sequence of printing blocks.","Haşiyə naxışları üçün qəlib nümunələri arasında göstərilir.","Указан среди штампов для набивки каймы."],
    fruit:["Documented in the book’s group of kelaghayi stamps based on the pomegranate.","Kitabda nar mövzulu kəlağayı qəlibləri sırasında göstərilir.","Описан в разделе о штампах кялагаи с мотивом граната."],
    centre:["The authors describe this motif as part of the centre of a Basqal scarf.","Müəlliflər bu naxışı Basqal kəlağayısının mərkəzi ilə əlaqələndirirlər.","Авторы описывают этот орнамент как элемент центра баскальского платка."]
  };
  const association = {
    buta:["The National Commission for UNESCO associates the broader buta motif with fire, life and continuity.","UNESCO üzrə Milli Komissiya ümumi buta motivini od, həyat və əbədiyyətlə əlaqələndirir.","Национальная комиссия по делам ЮНЕСКО связывает мотив бута в целом с огнём, жизнью и вечностью."],
    name:["The translation identifies the subject or descriptive name of the stamp. The cited catalogue does not give this entry a fixed symbolic meaning.","Tərcümə qəlibin mövzusunu və ya təsviri adını göstərir. Göstərilən kataloq bu naxış üçün sabit rəmzi məna müəyyən etmir.","Перевод передаёт изображённый предмет или описательное название штампа. В каталоге для этого мотива не указано закреплённого символического значения."],
    centre:["The book records an interpretation of the completed cross as the world’s centre and the enclosing shape as the universe.","Kitabda tamamlanan xaç dünyanın mərkəzi, onu əhatə edən forma isə kainat kimi izah olunur.","В книге приведено толкование, по которому завершённый крест обозначает центр мира, а окружающий контур — вселенную."],
    paradise:["The authors situate plant and bird imagery within descriptions of paradise in some scarf compositions.","Müəlliflər bəzi kəlağayı kompozisiyalarında bitki və quş təsvirlərini cənnət mövzusu ilə əlaqələndirirlər.","Авторы связывают растительные мотивы и изображения птиц с образом рая в некоторых композициях платков."],
    pomegranate:["The authors identify the fruit and blossom as long-established subjects in kelaghayi decoration.","Müəlliflər nar meyvəsi və çiçəyini kəlağayı bəzəyində qədimdən işlənən motivlər kimi göstərirlər.","Авторы называют плод и цветок граната давними мотивами орнамента кялагаи."],
    crescent:["The authors discuss the crescent as an old symbol of cosmic forces in West Asian beliefs. One block in the catalogue appears in a heyrati border.","Müəlliflər ayparanı Qərbi Asiya inanclarında kosmik qüvvələrin qədim rəmzi kimi təsvir edirlər. Kataloqda nümunələrdən biri heyratı haşiyəsində göstərilir.","Авторы описывают полумесяц как древний символ космических сил в верованиях Западной Азии. Один из штампов в каталоге показан в кайме хейрати."]
  };
  const items = [];
  function add(id,group,az,en,ru,referencePage,historyKey,meaningKey,geometry){
    items.push({id,group,az,en,ru,referencePage,history:history[historyKey],meaning:association[meaningKey],national:id==="buta",shape:pattern(geometry)});
  }
  add("buta","buta","Buta","Buta","Бута","80–81","book","buta",simpleButa);
  add("shah-buta","buta","Şah-buta","Royal buta","Королевская бута","80–81","book","name",basic+inner+at(floral(7,14,6,true),-4,15,.9)+at(dots(16,29),-2,1,1));
  add("bala-buta","buta","Bala buta","Little buta","Малая бута","80–81","buta","name",at(compact+curls,0,2,.8)+at(ring(9,7),24,-20,.6));
  add("kusulu-buta","buta","Küsülü buta","Offended buta","Обиженная бута","80–81","buta","name",at(compact+path("M-15 13Q-2 -10 8 9Q11 18 -2 24"),2,0,1,-42)+dot(25,-8)+dot(29,-2));
  add("gullu-buta","buta","Güllü buta","Flowered buta","Цветочная бута","80–81","buta","name",basic+at(floral(7,18,9),-6,13,.93)+at(floral(4,11,6),8,-13,.6));
  add("hirsli-buta","buta","Hirsli buta","Angry buta","Сердитая бута","80–81","buta","name",path("M31 -40L15 -17L24 -9L17 -5Q38 15 15 31Q-4 49 -25 31Q-45 12 -21 -9Z")+path("M-16 21L-5 3L2 14L13 -2")+dot(8,23));
  add("cut-buta","buta","Cüt buta","Paired buta","Парная бута","80–81","buta","name",at(simpleButa,-18,0,.52,-8)+at(simpleButa,18,0,.52,188)+dot(0,0,2));
  add("hamila-buta","buta","Hamilə buta","Expectant buta","Бу́та в ожидании","80–81","buta","name",basic+at(simpleButa,-4,13,.46,15)+dot(7,-18));
  add("sevgili-buta","buta","Sevgili buta","Loving buta","Влюблённая бута","80–81","buta","name",at(compact,-13,0,.67,-29)+at(compact,13,0,.67,29)+path("M0 19C-16 10 -10 -1 0 5C10 -1 16 10 0 19Z"));
  add("badam-buta","buta","Badam buta","Almond buta","Миндальная бута","80–81","buta","name",almond);
  add("sarmasiqli-buta","buta","Sarmaşıqlı buta","Ivy buta","Бута с плющом","100–101","wood","name",basic+at(vine,-4,11,.58,-61));
  add("gobek","geometry","Göbək","Central medallion","Центральный медальон","76–77","centre","centre",medallion);
  add("gunes","geometry","Günəş","Sun","Солнце","80–81","strip","name",sun);
  add("aypara","geometry","Aypara","Crescent","Полумесяц","90–92","strip","crescent",crescent);
  add("heyat-agaci","flora","Şah-həyat ağacı","Royal tree of life","Царское древо жизни","80–81","wood","name",tree);
  add("kicik-cicek","flora","Kiçik çiçək","Small flower","Маленький цветок","82–83","wood","name",floral(5,26,14)+dots(5,32));
  add("gunebaxan","flora","Günəbaxan","Sunflower","Подсолнух","82–83","wood","name",floral(13,37,8,true)+ring(10,14));
  add("heyva-gulu","flora","Heyva gülü","Quince blossom","Цветок айвы","82–83","wood","name",floral(5,33,19)+at(around(path("M0 -8V-14"),5),0,0,1,36));
  add("cobanyastigi","flora","Çobanyastığı","Chamomile","Ромашка","82–83","wood","name",floral(9,34,9)+dots(9,11));
  add("yarpaq","flora","Yarpaq","Leaf","Лист","82–83","wood","name",leaf);
  add("qizilgul","flora","Qızılgül","Rose","Роза","82–83","metal","name",rose);
  add("alca-gulu","flora","Alça gülü","Cherry plum blossom","Цветок алычи","82–83","book","name",floral(5,30,15,true)+dots(5,21)+at(leaf,17,20,.42,28));
  add("budaq","flora","Budaq","Branch","Ветка","82–83","strip","name",branch);
  add("sarmasiq","flora","Sarmaşıq","Ivy","Плющ","82–83","metal","name",vine);
  add("mese","flora","Meşə","Forest","Лес","82–83","metal","name",at(tree,0,0,.92)+at(tree,-24,11,.44)+at(tree,24,11,.44)+path("M-40 35H40"));
  add("nargulu","flora","Nargülü","Pomegranate blossom","Цветок граната","84–87","fruit","pomegranate",blossom);
  add("cir-nar","flora","Cır nar","Wild pomegranate","Дикий гранат","84–87","fruit","pomegranate",at(fruit,0,5,.78)+at(leaf,21,-24,.48,15));
  add("qosa-nargulu","flora","Qoşanargülü","Double pomegranate blossom","Парный цветок граната","86–87","fruit","pomegranate",at(blossom,-17,1,.67,-28)+at(blossom,17,1,.67,28)+path("M-22 23Q0 33 22 23"));
  add("nar","flora","Nar","Pomegranate","Гранат","84–87","fruit","pomegranate",fruit);
  add("baliq","birds","Balıq","Fish","Рыба","76–77","book","name",fish);
  add("bulbul","birds","Bülbül","Nightingale","Соловей","80–83","wood","paradise",songbird);
  add("bulbul-qizilgul","birds","Bülbül və qızılgül","Nightingale and rose","Соловей и роза","80–83","wood","paradise",at(songbird,0,13,.86)+at(rose,14,-21,.45));
  add("goyercin","birds","Göyərçin","Pigeon","Голубь","80–83","wood","paradise",bird("L-34 2L-28 -6L-17 4")+path("M-8 13Q1 7 9 8"));
  add("sanapipik","birds","Şanapipik","Hoopoe","Удод","80–83","wood","paradise",bird("L-37 0L-24 2",path("M12 -15Q-4 -29 -2 -33Q3 -35 16 -23Q8 -35 14 -35Q20 -34 21 -23Q22 -31 27 -31Q33 -28 27 -17")));
  add("qaratoyug","birds","Qaratoyuğ","Blackbird","Чёрный дрозд","80–83","wood","paradise",bird("L-43 0L-37 -7L-14 4")+path("M-4 16L8 9M-10 15l8 -8"));
  return items;
})();
const motifs = new Map(ornament.map(item => [item.id,item]));
const motifPreview = item => `<svg viewBox="-47 -47 94 94" aria-hidden="true" focusable="false">${item.shape}</svg>`;
