/**
 * Easily customize text, questions, teases, and the final love note here.
 */
export const CONFIG = {
  intro: {
    eyebrow: 'A little world, made just for you',
    title: 'Under the Blossoms',
    subtitle: 'Before this year fades away, I saved a quiet moment under falling sakura — just for us.',
    ctaLabel: 'Click here for surprise',
    sadCtaLabel: 'If you feel sad from me',
    feelSadCtaLabel: 'If you feel sad',
    singleCtaLabel: 'For Singles',
  },

  video: {
    src: './surprise-video.mp4',
    title: 'A Special Moment For You',
    skipLabel: 'Continue',
  },

  sadVideo: {
    src: './sad-video.mp4',
    title: 'If You Ever Feel Sad…',
    backLabel: 'Back Home',
  },

  feelSadVideo: {
    src: './feel-sad-video.mp4',
    title: 'A Little Smile For You',
    backLabel: 'Back Home',
  },

  singleVideo: {
    src: './single-video.mp4',
    title: 'Stay Strong, Legend',
    backLabel: 'Back Home',
  },

  maxNoClicks: 10,

  questions: [
    {
      id: 'happy',
      eyebrow: 'Question One',
      text: 'Are you happy with me this year?',
      subtext: 'Be honest… the blossoms are watching.',
      yesLabel: 'Yes',
      noLabel: 'No',
      finalHint: 'Okay, no more escaping — only Yes left now 💕',
      teases: [
        'Wait… are you sure? 🥺',
        'Oops, that button slipped away!',
        'Nice try — think again 🌸',
        'My heart refuses to believe that!',
        'Almost caught it… nope!',
        'I remember all those smiles though 💗',
        'You are really testing my petals huh?',
        'Two escapes left before No disappears…',
        'One tiny escape left… ready to say Yes? ✨',
      ],
    },
    {
      id: 'love',
      eyebrow: 'Question Two',
      text: 'Do you really love me?',
      subtext: 'Every falling petal already knows the answer.',
      yesLabel: 'Yes',
      noLabel: 'No',
      finalHint: 'Too late to hide it — I knew you would say Yes 💖',
      teases: [
        'Hey! That was a tiny mistake right? 🥺',
        'That button has a mind of its own!',
        'You missed the glowing one on the left 💗',
        'Not letting you say no to love!',
        'Whoa, quick fingers… try again!',
        'Even the cherry blossoms are giggling 🌸',
        'My heart skips every time you chase that button!',
        'Getting harder to catch, isn’t it?',
        'One tiny escape left…',
        'Final jump — surrender to Yes! 💕',
      ],
    },
  ],

  note: {
    eyebrow: 'Just For You',
    title: 'My Dearest Love,',
    paragraphs: [
      'Thank you for being the softest, brightest part of my entire year. Every ordinary day turned into a memory worth keeping just because I got to share it with you.',
      'Your laugh makes the hardest moments disappear, your presence feels like home, and loving you has been the easiest and most wonderful thing I have ever done.',
      'Like these cherry blossoms blooming all over again each season, I hope we keep growing, laughing, dreaming, and choosing each other through every year that comes next.',
      'No matter how many petals fall or how fast time moves, my favorite place in the whole world will always be right beside you.',
    ],
    closing: 'Forever & always yours,',
    signature: 'With all my heart ❤️',
    replayLabel: 'Replay Surprise',
    rewatchLabel: 'Watch Video Again',
  },
};
