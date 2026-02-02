import Modal, { IInternalModalAttrs } from "flarum/common/components/Modal";
import Mithril from "mithril";
import UserStats from "../UserStats";
import User from "flarum/common/models/User";
import app from "flarum/forum/app";

interface StatsModalAttrs extends IInternalModalAttrs {
  user: User;
}

export default class StatsModal extends Modal<StatsModalAttrs> {
  className(): string {
    return 'stats-modal';
  }

  title(): Mithril.Children {
    return app.translator.trans('justoverclock-stats.forum.statsModalTitle');
  }

  content(): Mithril.Children {
    return (
      <div className="edit-stat-modal-container">
        <UserStats user={this.attrs.user} />
      </div>
    );
  }
}
