import Component, { ComponentAttrs } from 'flarum/common/Component';
import Mithril from 'mithril';
import app from 'flarum/forum/app';
import User from 'flarum/common/models/User';
import { ApiResponse, BaseStat, UserStat } from './types';
import EditModal from './EditModal/EditModal';
import SingleUserStat from './SingleUserStat';

declare const m: { redraw(): void };

interface UserStatsAttrs { user: User; }

export default class UserStats extends Component<UserStatsAttrs> {
  public userStat: ApiResponse | null = null;

  oninit(vnode: Mithril.Vnode<ComponentAttrs, this>) {
    super.oninit(vnode);
    this.userStat = null;
    this.getUserStat();
  }

  view(): Mithril.Children {
    if (!this.userStat) return <div></div>;

    // @ts-expect-error Flarum Model.data exists at runtime but is not fully typed
    const data = this.attrs.user.data;
    const a = (data && data.attributes) || {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(a, k);

    const moneyName     = app.translator.trans('justoverclock-stats.forum.moneyName');
    const topicsName    = app.translator.trans('justoverclock-stats.forum.topics');
    const repliesName   = app.translator.trans('justoverclock-stats.forum.replies');
    const followingName = app.translator.trans('justoverclock-stats.forum.following');
    const followersName = app.translator.trans('justoverclock-stats.forum.followers');


    const canEditStats: boolean = !!a.canEditStats;

    return (
      <div className="show-stats-wrapper">
        <div className="user-stats-fe show-stats-container">
          {has('money') && (
            <SingleUserStat name={moneyName} icon="fa-duotone fa-solid fa-coin-front" value={a.money ?? 0} />
          )}
          {has('discussionCount') && (
            <SingleUserStat name={topicsName} icon="fa-duotone fa-solid fa-message-smile" value={a.discussionCount ?? 0} />
          )}
          {has('commentCount') && (
            <SingleUserStat name={repliesName} icon="fa-duotone fa-solid fa-message-heart" value={a.commentCount ?? 0} />
          )}
          {has('followingCount') && (
            <SingleUserStat name={followingName} icon="fa-duotone fa-solid fa-person-dress-fairy" value={a.followingCount ?? 0} />
          )}
          {has('followerCount') && (
            <SingleUserStat name={followersName} icon="fa-duotone fa-solid fa-head-side-heart" value={a.followerCount ?? 0} />
          )}

          {this.userStat.data && this.userStat.data.map((stat: UserStat) => {
            const included = this.userStat?.included;
            const baseStat: BaseStat | null | undefined = included
              ? included.find(
                  (b) => b.id.toString() === stat.attributes.baseStatId.toString()
                )
              : null;
            const name = baseStat?.attributes.name || '';
            const value = stat.attributes.value;

            return (
              <SingleUserStat
                name={name}
                icon="fa-duotone fa-chart-simple"
                value={value}
                onclick={() => { canEditStats ? this.openEditModal(stat, baseStat, this.attrs.user) : null; }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  openEditModal(stat: UserStat, baseStat: any, user: User) {
    app.modal.show(EditModal, { stat, baseStat, user, editUserStat: this.editUserStat.bind(this) });
  }

  editUserStat(id: string | number, newValue: string | number) {
    app.request({
      method: 'PATCH',
      url: `${app.forum.attribute('apiUrl')}/user-stats/${id}`,
      body: { data: { attributes: { value: Number(newValue) } } }
    }).then(() => {
      app.alerts.show({ type: 'success' }, app.translator.trans('justoverclock-stats.forum.successStatEdited'));
      this.getUserStat();
    }).catch(() => {
      app.alerts.show({ type: 'error' }, app.translator.trans('justoverclock-stats.forum.failStatEdited'));
    });
  }

  getUserStat() {
    // @ts-expect-error Flarum Model.data.id exists at runtime
    const userId = this.attrs.user.data.id;
    app.request({
      method: 'GET',
      url: `${app.forum.attribute('apiUrl')}/user-stats/${userId}`,
    }).then((res) => {
      this.userStat = res as ApiResponse;
      m.redraw();
    }).catch(() => {
      this.userStat = null;
      m.redraw();
    });
  }
}
