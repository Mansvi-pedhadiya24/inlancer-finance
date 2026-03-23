"""add last seen to users

Revision ID: c3a30c2bf0ca
Revises: 3d4117ef2eaf
Create Date: 2026-03-03 15:54:37.323016

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'c3a30c2bf0ca'
down_revision: Union[str, Sequence[str], None] = '3d4117ef2eaf'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # SIRF LAST_SEEN COLUMN ADD KAREIN
    op.add_column('users', sa.Column('last_seen', sa.DateTime(), nullable=True))

def downgrade() -> None:
    # LAST_SEEN COLUMN HATA DEIN (IF ROLLBACK)
    op.drop_column('users', 'last_seen')