import Component, { ComponentAttrs } from 'flarum/common/Component';
import Mithril from 'mithril';
import app from 'flarum/forum/app';
import User from 'flarum/common/models/User';
import StatsModal from './StatsModal/StatsModal';

interface UserStatsPopoverAttrs extends ComponentAttrs {
  user: User;
}

export default class UserStatsPopover extends Component<UserStatsPopoverAttrs> {
  openModal() {
    app.modal.show(StatsModal, { user: this.attrs.user });
  }

  view(): Mithril.Children {
    return (
      <div
        className="stats-btn-popover"
        role="button"
        aria-label="Open stats"
        tabindex="0"
        onclick={() => this.openModal()}
        onkeydown={(e: KeyboardEvent) => ((e.key === 'Enter' || e.key === ' ') && this.openModal())}
      >
        <i className="fa-duotone fa-solid fa-star-shooting stats-btn-icon" aria-hidden="true"></i>
      </div>
    );
  }
}
