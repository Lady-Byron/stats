<?php

namespace Justoverclock\Stats\Controller\BaseStats;

use Carbon\Carbon;
use Flarum\Api\Controller\AbstractCreateController;
use Flarum\Foundation\ValidationException;
use Flarum\Http\RequestUtil;
use Flarum\User\Exception\PermissionDeniedException;
use Flarum\User\User;
use Illuminate\Support\Arr;
use Justoverclock\Stats\Model\BaseStat;
use Justoverclock\Stats\Model\UserStat;
use Justoverclock\Stats\Serializer\BaseStatSerializer;
use Psr\Http\Message\ServerRequestInterface;
use Tobscure\JsonApi\Document;

class CreateBaseStatController extends AbstractCreateController
{

    public $serializer = BaseStatSerializer::class;

    /**
     * Handle the incoming request and return the data.
     *
     * @param ServerRequestInterface $request
     * @param Document $document
     * @return BaseStat
     * @throws PermissionDeniedException
     */
    protected function data(ServerRequestInterface $request, Document $document)
    {
        $actor = RequestUtil::getActor($request);
        $actor->assertAdmin();

        $data = $request->getParsedBody();

        $name = Arr::get($data, 'data.attributes.stat_name', '');
        $img = Arr::get($data, 'data.attributes.stat_img', '');

        if (empty(trim($name)) || mb_strlen($name) > 255) {
            throw new ValidationException(['name' => 'Stat name is required and must not exceed 255 characters.']);
        }

        if (empty(trim($img)) || !filter_var($img, FILTER_VALIDATE_URL)) {
            throw new ValidationException(['img' => 'A valid image URL is required.']);
        }

        $stat = new BaseStat();
        $stat->name = trim($name);
        $stat->img = trim($img);
        $stat->save();

        $now = Carbon::now();

        User::query()->chunkById(500, function ($users) use ($stat, $now) {
            $rows = [];
            foreach ($users as $user) {
                $rows[] = [
                    'user_id' => $user->id,
                    'base_stat_id' => $stat->id,
                    'value' => 0,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
            if (!empty($rows)) {
                UserStat::insert($rows);
            }
        });

        return $stat;
    }
}
