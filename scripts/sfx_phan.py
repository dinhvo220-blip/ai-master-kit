import json
E=[['whoosh_soft',3.6,-11],['glass_clink',2.84,-14],['whoosh_fast',1.12,-16],['glass_clink',6.6,-14],
['whoosh_fast',8.15,-15],['whoosh_fast',9.9,-15],['whoosh_fast',14.12,-15],['shimmer',17.1,-16],['hit_soft',22.6,-12],
['whoosh_soft',25.45,-11],['whoosh_fast',27.45,-15],['pop_soft',34.2,-16],['glass_clink',35.9,-13],['whoosh_soft',38.15,-11],['ding_luxury',38.55,-15],
['pop_soft',41.12,-14],['pop_soft',41.98,-14],['whoosh_fast',43.72,-15],['glass_clink',46.44,-14],['whoosh_fast',49.8,-15],['shimmer',55.15,-15],['whoosh_soft',56.25,-11],['sparkle_long',56.7,-14]]
json.dump(E,open('sfx_events.json','w'))
