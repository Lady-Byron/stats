import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import UserCard from 'flarum/forum/components/UserCard';
import UserStatsPopover from './components/UserStatsPopover';

app.initializers.add('justoverclock/stats', () => {
  extend(UserCard.prototype, 'infoItems', function (items) {
    items.add('userStats', <UserStatsPopover user={this.attrs.user} />, -100);
  });
});
