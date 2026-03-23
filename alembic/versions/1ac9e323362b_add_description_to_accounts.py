"""add description to accounts

Revision ID: 1ac9e323362b
Revises: fc7fd7ce7a23
Create Date: 2026-03-09 15:53:29.514124

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '1ac9e323362b'
down_revision: Union[str, Sequence[str], None] = 'fc7fd7ce7a23'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('accounts', sa.Column('description', sa.String(length=500), nullable=True))


# def downgrade() -> None:
#     # op.drop_column('accounts', 'description')