'use strict';

const replay = document.getElementById('grimvale-replay');
const rosterButton = document.getElementById('replay-roster');
const staleButton = document.getElementById('replay-stale');
const rewardButton = document.getElementById('replay-reward');
const resetButton = document.getElementById('replay-reset');
const fightStatus = document.getElementById('replay-fight-status');
const feedback = document.getElementById('replay-feedback');

// The replay starts after the hall was completed and the slime roster was prepared.
let fightComplete = false;

rosterButton.addEventListener('click', () => {
    feedback.textContent = 'Same roster reused. The two enemies already prepared for this fight were returned.';
});

staleButton.addEventListener('click', () => {
    feedback.textContent = 'Late result blocked. The hall was already complete, and the slime fight is still active.';
});

rewardButton.addEventListener('click', () => {
    if (fightComplete) {
        feedback.textContent = 'Duplicate reward blocked. The fight was already recorded as complete.';
        return;
    }

    fightComplete = true;
    fightStatus.textContent = 'Complete';
    rosterButton.disabled = true;
    staleButton.disabled = true;
    rewardButton.textContent = 'Apply reward again';
    feedback.textContent = 'Fight complete. The first reward result was NO_DROP. Try applying the reward again.';
});

resetButton.addEventListener('click', () => {
    fightComplete = false;
    fightStatus.textContent = 'Active';
    rosterButton.disabled = false;
    staleButton.disabled = false;
    rewardButton.textContent = 'Apply fight reward';
    feedback.textContent = 'Replay reset. The slime fight is active again with two enemies ready for combat.';
});

replay.hidden = false;
document.getElementById('grimvale-replay-jump').hidden = false;
