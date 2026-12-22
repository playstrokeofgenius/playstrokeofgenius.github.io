// Everything the host says. He is the man from The Scream, he has opinions, and he fits about 70 letters in his box.
const VOICE = {
  welcome: ["Oh good, a visitor. I have been screaming since 1893.", "Welcome to my sky. Wipe your feet. The paint is wet.", "You came back! I nearly smiled. Nearly.", "Step up to the canvas. I will hold my face."],
  played: ["Today's canvas is dry. Come scream in Unlimited.", "You did your ten. I am still recovering.", "New canvas at midnight. I will wait here. Screaming."],
  resume: ["You left your canvas half done! Finish it."],
  dailyStart: ["Ten questions. One canvas. Deep breath.", "Today's canvas. Everyone gets the same one."],
  endlessStart: ["Three lives. No end. I know the feeling.", "Unlimited! Like my scream. Off we go."],
  ask: ["Scream it out!", "The clock is wet paint. Move!", "Anything? Anything at all?", "I know this one. I cannot say it.", "Type fast. I am holding my face.", "Go on. Impress a painting."],
  hurry: ["Five seconds! AAAAAH!", "Hurry! The paint is running!", "Tick tock! My face hurts!", "Say something! ANYTHING!"],
  mean: ["Hmm. My eyes are only paint. Which one?", "I think I know that word. Do you?", "Spelling! My oldest enemy. This one?", "Close to something. Point at it."],
  retype: ["Again! Slower! The clock waited for you."],
  right: ["Yes! Look at that paint go!", "Correct! I am as shocked as you are.", "Beautiful. Hang it in a museum.", "Right! One bold brushstroke.", "Exactly! My hands may never come down.", "Yes! Vincent would be jealous.", "Correct! That is a happy scream.", "A masterstroke. Truly.", "Right again? Who ARE you?", "Yes! The stars are swirling for you."],
  fast: ["That was FAST. My face barely moved.", "Lightning! Did you even read it?", "Quick hands! Painter's hands!"],
  wrong: ["No! Oh no no no.", "Wrong. Now you see why I make this face.", "That one goes on the back of the canvas.", "Oof. Even the paint is dripping.", "Not quite. I felt that in my cheekbones.", "No. But said with confidence!", "Wrong! The sky has gone gray."],
  time: ["TIME! The paint dried on you!", "Too slow! Everything is melting!", "Silence?! I am the quiet one here!", "Fifteen seconds, gone. AAAAAAAH!"],
  pass: ["Honest. I respect it. Still wrong.", "No idea? Me neither, most days.", "Skipped! The canvas weeps."],
  appeal: ["Fine. FINE. I will allow it.", "Very well. The judge was a painting."],
  gold: ["Golden question! Double points!", "Gold paint! Do not waste it!"],
  combo: ["Someone hold my face. You are on fire!", "Again! Again! The paint is flying!", "Unstoppable! I need to sit down."],
  up: ["", "Yellow! Somebody turned the sun on.", "Green! Who watered the stars?", "Red! Is it hot in here, or is it you?", "Purple! Very royal. I should bow.", "RAINBOW! Every color! I am out of scream."],
  best: ["Your best ever! I would clap, but, hands."],
  end: ["Still blue. So am I. Try again?", "A little yellow. A hopeful start.", "Green! Something is growing here.", "Red! That took some heat.", "Purple! One breath from the rainbow.", "The whole rainbow. I am speechless."],
  test: ["A practice sketch. Nobody will ever know."],
};
const RANKS = ["Blank Canvas", "Blank Canvas", "Doodler", "Finger Painter", "Dabbler", "Sketch Artist", "Apprentice", "Brush Slinger", "Color Thief", "Sky Painter", "Old Master", "Living Masterpiece"];
const MOODS = ["", "Doodle", "Sketch", "Study", "Masterwork", "Madness"];   // what players see for difficulty 1-5
